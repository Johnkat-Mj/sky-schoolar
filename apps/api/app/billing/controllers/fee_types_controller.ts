import { HttpContext } from '@adonisjs/core/http'
import BillingService from '#app/billing/services/billing_service'
import FeeTypeTransformer from '#app/billing/transformers/fee_type_transformer'
import { createFeeTypeValidator, updateFeeTypeValidator } from '#app/billing/validators/billing'

export default class FeeTypesController {
  private billing = new BillingService()

  async index({ schoolContext, serialize }: HttpContext) {
    const feeTypes = await this.billing.listFeeTypes(schoolContext.schoolId)
    return serialize.withoutWrapping(FeeTypeTransformer.transform(feeTypes))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createFeeTypeValidator)
    const feeType = await this.billing.createFeeType(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(FeeTypeTransformer.transform(feeType))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateFeeTypeValidator)
    const feeType = await this.billing.updateFeeType(
      schoolContext.schoolId,
      params.feeTypeId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FeeTypeTransformer.transform(feeType))
  }
}
