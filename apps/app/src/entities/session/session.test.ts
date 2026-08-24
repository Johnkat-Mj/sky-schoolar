import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mapActiveUserSession, mapSessionUser, toUpdateUserProfilePayload } from './mappers.ts'
import { sessionKeys } from './query-keys.ts'

void test('active session mapper derives device information without losing server identity', () => {
  const session = mapActiveUserSession({
    id: 'record-1',
    sessionId: 'session-1',
    isCurrent: true,
    ipAddress: '127.0.0.1',
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',
    lastSeenAt: '2026-08-21T10:00:00.000Z',
    expiresAt: '2026-08-22T10:00:00.000Z',
    revokedAt: null,
  })

  assert.equal(session.sessionId, 'session-1')
  assert.equal(session.isCurrent, true)
  assert.equal(session.deviceKind, 'mobile')
  assert.equal(session.operatingSystem, 'iOS')
  assert.equal(session.browser, 'Safari')
})

void test('active session query key remains user-scoped below the session root', () => {
  assert.deepEqual(sessionKeys.activeSessions(), ['session', 'active-sessions'])
})

void test('profile payload trims editable fields and clears an empty avatar', () => {
  assert.deepEqual(
    toUpdateUserProfilePayload({
      fullName: '  Grace Kabeya  ',
      avatarUrl: '   ',
      locale: 'sw',
    }),
    {
      fullName: 'Grace Kabeya',
      avatarUrl: null,
      locale: 'sw',
    },
  )
})

void test('session mapper falls back to a supported profile locale', () => {
  const user = mapSessionUser({
    id: 'user-1',
    fullName: null,
    email: 'user@schoolar.test',
    locale: 'unsupported',
    avatarUrl: null,
    emailVerifiedAt: null,
    lastLoginAt: null,
    defaultSchoolId: null,
    createdAt: '2026-08-21T10:00:00.000Z',
    updatedAt: '2026-08-21T10:00:00.000Z',
  })

  assert.equal(user.name, 'user@schoolar.test')
  assert.equal(user.locale, 'fr')
  assert.deepEqual(sessionKeys.contexts(), ['session', 'context'])
})
