import { HttpContext } from '@adonisjs/core/http'
import Role from '#identity/models/role'
import Permission from '#identity/models/permission'
import RbacService from '#identity/services/rbac_service'
import { createRoleValidator, updateRoleValidator } from '#identity/validators/rbac'

export default class RolesController {
  private rbac = new RbacService()

  async index({ schoolContext }: HttpContext) {
    return Role.query().where('schoolId', schoolContext.schoolId).preload('permissions').orderBy('createdAt', 'asc')
  }

  async store({ request, schoolContext }: HttpContext) {
    const payload = await request.validateUsing(createRoleValidator)
    return this.rbac.createRole(schoolContext.schoolId, payload, schoolContext.userId)
  }

  async update({ request, params, schoolContext }: HttpContext) {
    const payload = await request.validateUsing(updateRoleValidator)
    return this.rbac.updateRole(schoolContext.schoolId, params.roleId, payload, schoolContext.userId)
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.rbac.deleteRole(schoolContext.schoolId, params.roleId, schoolContext.userId)
  }

  async permissions({ schoolContext }: HttpContext) {
    void schoolContext
    return Permission.query().orderBy('module', 'asc').orderBy('action', 'asc')
  }
}
