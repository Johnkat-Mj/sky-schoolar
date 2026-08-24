import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import ApiException from '#core/exceptions/api_exception'
import type { PermissionKey } from '#identity/constants/permissions'

interface PermissionOptions {
  permission: PermissionKey
}

export default class PermissionMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options: PermissionOptions) {
    const schoolContext = ctx.schoolContext
    const granted = schoolContext.roleKey === 'owner' || schoolContext.permissions.has(options.permission)

    if (!granted) {
      throw new ApiException('You do not have permission to perform this action.', {
        code: 'RBAC_PERMISSION_MISSING',
        status: 403,
        details: { permission: options.permission },
      })
    }

    return next()
  }
}
