import { test } from '@japa/runner'
import ApiException from '#core/exceptions/api_exception'
import PermissionMiddleware from '#identity/middleware/permission_middleware'
import type { SchoolContext } from '#app/tenancy/types/school_context'

function makeContext(overrides: Partial<SchoolContext> = {}): SchoolContext {
  return {
    userId: 'user-id',
    schoolId: 'school-id',
    membershipId: 'membership-id',
    roleId: 'role-id',
    roleKey: 'member',
    permissions: new Set(),
    sectionScope: 'all',
    classScope: 'all',
    requestId: 'request-id',
    source: 'web',
    ...overrides,
  }
}

test.group('permission middleware', () => {
  test('allows an owner without enumerating every permission', async ({ assert }) => {
    const middleware = new PermissionMiddleware()
    let continued = false

    await middleware.handle(
      { schoolContext: makeContext({ roleKey: 'owner' }) } as never,
      async () => {
        continued = true
      },
      { permission: 'roles.manage' },
    )

    assert.isTrue(continued)
  })

  test('allows an explicitly granted permission', async ({ assert }) => {
    const middleware = new PermissionMiddleware()
    let continued = false

    await middleware.handle(
      {
        schoolContext: makeContext({ permissions: new Set(['users.read']) }),
      } as never,
      async () => {
        continued = true
      },
      { permission: 'users.read' },
    )

    assert.isTrue(continued)
  })

  test('returns a stable error when permission is missing', async ({ assert }) => {
    const middleware = new PermissionMiddleware()

    try {
      await middleware.handle(
        { schoolContext: makeContext() } as never,
        async () => {},
        { permission: 'roles.manage' },
      )
      assert.fail('Expected missing permission to be rejected')
    } catch (error) {
      assert.instanceOf(error, ApiException)
      assert.equal((error as ApiException).code, 'RBAC_PERMISSION_MISSING')
      assert.deepEqual((error as ApiException).details, { permission: 'roles.manage' })
    }
  })
})
