import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mapRole } from './mappers.ts'
import { roleKeys } from './query-keys.ts'

void test('mapRole maps nested permissions', () => {
  const role = mapRole({
    id: 'role-1',
    name: 'Secretary',
    key: 'secretary',
    description: null,
    isSystem: false,
    permissions: [
      {
        id: 'permission-1',
        module: 'users',
        action: 'read',
        key: 'users.read',
        description: 'Read users',
      },
    ],
    createdAt: '2026-08-20T00:00:00.000Z',
    updatedAt: '2026-08-20T00:00:00.000Z',
  })
  assert.equal(role.permissions[0]?.key, 'users.read')
})

void test('role query keys isolate schools', () => {
  assert.notDeepEqual(roleKeys.list('school-a'), roleKeys.list('school-b'))
})
