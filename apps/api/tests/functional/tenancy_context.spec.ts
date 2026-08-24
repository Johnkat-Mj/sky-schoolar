import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import ApiException from '#core/exceptions/api_exception'
import User from '#identity/models/user'
import RbacService from '#identity/services/rbac_service'

test.group('tenancy context', group => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('resolves an explicit school membership', async ({ assert }) => {
    const rbac = new RbacService()
    const user = await User.create({
      fullName: 'Owner One',
      email: `owner-${randomUUID()}@schoolar.test`,
      password: 'Password123!',
    })
    const { school } = await rbac.createSchoolForOwner(user, {
      name: 'School One',
      slug: `school-${randomUUID()}`,
    })

    const membership = await rbac.getActiveMembership(user, school.id)

    assert.equal(membership.schoolId, school.id)
    assert.equal(membership.userId, user.id)
    assert.equal(membership.role.key, 'owner')
  })

  test('rejects a school that belongs to another user', async ({ assert }) => {
    const rbac = new RbacService()
    const firstUser = await User.create({
      fullName: 'Owner One',
      email: `owner-${randomUUID()}@schoolar.test`,
      password: 'Password123!',
    })
    const secondUser = await User.create({
      fullName: 'Owner Two',
      email: `owner-${randomUUID()}@schoolar.test`,
      password: 'Password123!',
    })
    const { school: secondSchool } = await rbac.createSchoolForOwner(secondUser, {
      name: 'School Two',
      slug: `school-${randomUUID()}`,
    })

    try {
      await rbac.getActiveMembership(firstUser, secondSchool.id)
      assert.fail('Expected the cross-tenant membership lookup to fail')
    } catch (error) {
      assert.instanceOf(error, ApiException)
      assert.equal((error as ApiException).code, 'TENANCY_MEMBERSHIP_NOT_FOUND')
      assert.equal((error as ApiException).status, 403)
    }
  })
})
