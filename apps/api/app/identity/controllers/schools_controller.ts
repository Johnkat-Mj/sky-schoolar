import { HttpContext } from '@adonisjs/core/http'
import RbacService from '#identity/services/rbac_service'
import { createSchoolValidator } from '#identity/validators/rbac'
import Membership from '#app/tenancy/models/membership'

export default class SchoolsController {
  private rbac = new RbacService()

  async index({ auth }: HttpContext) {
    const user = auth.getUserOrFail()
    return Membership.query()
      .where('userId', user.id)
      .where('status', 'active')
      .orderBy('createdAt', 'asc')
      .preload('school')
      .preload('role')
  }

  async store({ request, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const payload = await request.validateUsing(createSchoolValidator)

    return this.rbac.createSchoolForOwner(user, payload, { startOnboarding: true })
  }
}
