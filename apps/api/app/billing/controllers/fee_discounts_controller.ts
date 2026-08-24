import { HttpContext } from '@adonisjs/core/http'
import BillingService from '#app/billing/services/billing_service'
import FeeDiscountTransformer from '#app/billing/transformers/fee_discount_transformer'
import {
  createFeeDiscountValidator,
  grantFeeDiscountValidator,
  updateFeeDiscountValidator,
} from '#app/billing/validators/billing'

export default class FeeDiscountsController {
  private billing = new BillingService()

  async store({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createFeeDiscountValidator)
    const discount = await this.billing.createDiscount(
      schoolContext.schoolId,
      params.feeTypeId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FeeDiscountTransformer.transform(discount))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateFeeDiscountValidator)
    const discount = await this.billing.updateDiscount(
      schoolContext.schoolId,
      params.discountId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FeeDiscountTransformer.transform(discount))
  }

  async grant({ request, params, schoolContext }: HttpContext) {
    const payload = await request.validateUsing(grantFeeDiscountValidator)
    return this.billing.grantDiscount(
      schoolContext.schoolId,
      params.discountId,
      payload.studentId,
      schoolContext.userId,
    )
  }

  async revoke({ params, schoolContext }: HttpContext) {
    return this.billing.revokeDiscount(
      schoolContext.schoolId,
      params.discountId,
      params.studentId,
      schoolContext.userId,
    )
  }
}
