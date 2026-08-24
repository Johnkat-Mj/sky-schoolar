import assert from 'node:assert/strict'
import { test } from 'node:test'

import { hasSchoolPermission } from './permissions.ts'

void test('hasSchoolPermission grants owners and explicit permissions only', () => {
  assert.equal(hasSchoolPermission({ roleKey: 'owner', permissions: [] }, 'roles.manage'), true)
  assert.equal(
    hasSchoolPermission({ roleKey: 'staff', permissions: ['users.manage'] }, 'users.manage'),
    true,
  )
  assert.equal(hasSchoolPermission({ roleKey: 'staff', permissions: [] }, 'users.manage'), false)
})
