import { HttpContext } from '@adonisjs/core/http'
import BillingService from '#app/billing/services/billing_service'
import FeeScheduleEntryTransformer from '#app/billing/transformers/fee_schedule_entry_transformer'
import { createFeeScheduleEntryValidator, updateFeeScheduleEntryValidator } from '#app/billing/validators/billing'

export default class FeeScheduleEntriesController {
  private billing = new BillingService()

  async store({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createFeeScheduleEntryValidator)
    const entry = await this.billing.createScheduleEntry(
      schoolContext.schoolId,
      params.feeTypeId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FeeScheduleEntryTransformer.transform(entry))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateFeeScheduleEntryValidator)
    const entry = await this.billing.updateScheduleEntry(
      schoolContext.schoolId,
      params.entryId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FeeScheduleEntryTransformer.transform(entry))
  }
}
