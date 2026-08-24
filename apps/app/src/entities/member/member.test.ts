import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mapMember, type ApiMember } from './mappers.ts'
import { memberKeys } from './query-keys.ts'

const apiMember: ApiMember = {
  id: 'membership-1',
  status: 'pending',
  sectionScope: 'all',
  classScope: 'selected',
  classIds: ['class-1'],
  user: { id: 'user-1', fullName: null, email: 'user@school.test', locale: 'fr', avatarUrl: null },
  role: { id: 'role-1', name: 'Teacher', key: 'teacher' },
  createdAt: '2026-08-20T00:00:00.000Z',
  updatedAt: '2026-08-20T00:00:00.000Z',
}

void test('mapMember maps API membership data to the member view model', () => {
  const member = mapMember(apiMember)
  assert.equal(member.user?.name, 'user@school.test')
  assert.equal(member.status, 'pending')
  assert.deepEqual(member.sectionIds, [])
  assert.deepEqual(member.classIds, ['class-1'])
})

void test('member query keys isolate schools', () => {
  assert.notDeepEqual(memberKeys.list('school-a'), memberKeys.list('school-b'))
  assert.deepEqual(memberKeys.list('school-a'), ['members', 'school', 'school-a', 'list'])
})
