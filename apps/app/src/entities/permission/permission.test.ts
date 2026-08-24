import assert from 'node:assert/strict'
import { test } from 'node:test'

import { groupPermissions } from './mappers.ts'
import { permissionKeys } from './query-keys.ts'

void test('groupPermissions groups the permission catalog by module', () => {
  const groups = groupPermissions([
    { id: '1', module: 'users', action: 'read', key: 'users.read', description: null },
    { id: '2', module: 'roles', action: 'read', key: 'roles.read', description: null },
    { id: '3', module: 'users', action: 'manage', key: 'users.manage', description: null },
  ])
  assert.deepEqual(
    groups.map(group => [group.module, group.permissions.length]),
    [
      ['users', 2],
      ['roles', 1],
    ],
  )
})

void test('permission query keys isolate schools', () => {
  assert.notDeepEqual(permissionKeys.catalog('school-a'), permissionKeys.catalog('school-b'))
})
