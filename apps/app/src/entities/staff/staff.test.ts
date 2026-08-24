import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mapStaffMember } from './mappers.ts'
import { staffKeys } from './query-keys.ts'

void test('staff mapper normalizes missing assignments', () => {
  const member = mapStaffMember({
    id: 'staff-1',
    userId: null,
    fullName: 'Ada',
    kind: 'teacher',
    functionTitle: 'Teacher',
    phone: null,
    email: null,
    status: 'active',
    hireDate: '2026-08-20',
    assignments: undefined as never,
  })
  assert.deepEqual(member.assignments, [])
})

void test('staff query keys include server filters', () => {
  assert.notDeepEqual(
    staffKeys.list('school-1', { kind: 'teacher' }),
    staffKeys.list('school-1', { kind: 'finance' }),
  )
})
