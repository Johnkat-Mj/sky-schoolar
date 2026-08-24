import { HttpContext } from '@adonisjs/core/http'
import StaffService from '#app/staff/services/staff_service'
import StaffMemberTransformer from '#app/staff/transformers/staff_member_transformer'
import { createStaffMemberValidator, updateStaffMemberValidator } from '#app/staff/validators/staff'

export default class StaffMembersController {
  private staff = new StaffService()

  async index({ request, schoolContext, serialize }: HttpContext) {
    const query = request.qs() as Record<string, string | undefined>
    const members = await this.staff.listStaffMembers(schoolContext.schoolId, {
      kind: query.kind,
      status: query.status,
      search: query.search?.trim(),
    })
    return serialize.withoutWrapping(StaffMemberTransformer.transform(members))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createStaffMemberValidator)
    const member = await this.staff.createStaffMember(
      schoolContext.schoolId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(StaffMemberTransformer.transform(member))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateStaffMemberValidator)
    const member = await this.staff.updateStaffMember(
      schoolContext.schoolId,
      params.staffMemberId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(StaffMemberTransformer.transform(member))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.staff.deleteStaffMember(
      schoolContext.schoolId,
      params.staffMemberId,
      schoolContext.userId,
    )
  }
}
