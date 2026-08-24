import { BaseTransformer } from '@adonisjs/core/transformers'

import type PaymentAllocation from '#app/payments/models/payment_allocation'

export default class PaymentAllocationTransformer extends BaseTransformer<PaymentAllocation> {
  toObject() {
    return {
      id: this.resource.id,
      feeScheduleEntryId: this.resource.feeScheduleEntryId,
      amountMinor: this.resource.amountMinor,
    }
  }
}
