import { HttpContext } from '@adonisjs/core/http'
import StaffService from '#app/staff/services/staff_service'
import StaffAssignmentTransformer from '#app/staff/transformers/staff_assignment_transformer'
import { createStaffAssignmentValidator } from '#app/staff/validators/staff'

export default class StaffAssignmentsController {
  private staff = new StaffService()

  async store({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createStaffAssignmentValidator)
    const assignment = await this.staff.createAssignment(
      schoolContext.schoolId,
      params.staffMemberId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(StaffAssignmentTransformer.transform(assignment))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.staff.deleteAssignment(
      schoolContext.schoolId,
      params.staffMemberId,
      params.assignmentId,
      schoolContext.userId,
    )
  }
}
