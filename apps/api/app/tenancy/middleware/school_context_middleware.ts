import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import ApiException from '#core/exceptions/api_exception'
import RbacService from '#identity/services/rbac_service'
import type { PermissionKey } from '#identity/constants/permissions'
import type { SchoolContext } from '#app/tenancy/types/school_context'

export default class SchoolContextMiddleware {
  private rbac = new RbacService()

  async handle(ctx: HttpContext, next: NextFn) {
    const schoolId = ctx.request.header('x-school-id')?.trim()
    if (!schoolId) {
      throw new ApiException('An active school is required for this request.', {
        code: 'TENANCY_SCHOOL_REQUIRED',
        status: 400,
        details: { header: 'x-school-id' },
      })
    }

    const user = ctx.auth.getUserOrFail()
    const membership = await this.rbac.getActiveMembership(user, schoolId)
    const permissions = (membership.role?.permissions ?? []).map(
      permission => permission.key as PermissionKey,
    )

    ctx.schoolContext = {
      userId: user.id,
      schoolId: membership.schoolId,
      membershipId: membership.id,
      roleId: membership.roleId,
      roleKey: membership.role?.key ?? null,
      permissions: new Set(permissions),
      sectionScope: membership.sectionScope,
      classScope: membership.classScope,
      requestId: ctx.requestId,
      source: 'web',
    }

    ctx.logger = ctx.logger.child({
      requestId: ctx.requestId,
      userId: user.id,
      schoolId: membership.schoolId,
      membershipId: membership.id,
    })

    return next()
  }
}

declare module '@adonisjs/core/http' {
  interface HttpContext {
    schoolContext: SchoolContext
  }
}
