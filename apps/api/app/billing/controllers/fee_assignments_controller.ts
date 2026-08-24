import { HttpContext } from '@adonisjs/core/http'
import BillingService from '#app/billing/services/billing_service'
import FeeAssignmentTransformer from '#app/billing/transformers/fee_assignment_transformer'
import { createFeeAssignmentValidator, updateFeeAssignmentValidator } from '#app/billing/validators/billing'

export default class FeeAssignmentsController {
  private billing = new BillingService()

  async store({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createFeeAssignmentValidator)
    const assignment = await this.billing.createFeeAssignment(
      schoolContext.schoolId,
      params.feeTypeId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FeeAssignmentTransformer.transform(assignment))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateFeeAssignmentValidator)
    const assignment = await this.billing.updateFeeAssignment(
      schoolContext.schoolId,
      params.assignmentId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FeeAssignmentTransformer.transform(assignment))
  }
}
