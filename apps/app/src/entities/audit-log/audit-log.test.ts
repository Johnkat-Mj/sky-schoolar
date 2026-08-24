import assert from 'node:assert/strict'
import { test } from 'node:test'

import { countChangedFields, mapAuditLog } from './mappers.ts'
import { auditLogKeys } from './query-keys.ts'

void test('audit mapper normalizes optional snapshots and actor references', () => {
  const log = mapAuditLog({
    id: 'log-1',
    action: 'student.updated',
    entityType: 'student',
    createdAt: '2026-08-21T10:00:00.000Z',
    before: { status: 'draft', firstName: 'Ada' },
    after: { status: 'active', firstName: 'Ada' },
  })

  assert.equal(log.actorUserId, null)
  assert.equal(log.entityId, null)
  assert.equal(countChangedFields(log), 2)
})

void test('audit query keys isolate schools and server filters', () => {
  assert.notDeepEqual(
    auditLogKeys.list('school-1', { entityType: 'student' }),
    auditLogKeys.list('school-2', { entityType: 'student' }),
  )
  assert.notDeepEqual(
    auditLogKeys.list('school-1', { action: 'created' }),
    auditLogKeys.list('school-1', { action: 'updated' }),
  )
})
