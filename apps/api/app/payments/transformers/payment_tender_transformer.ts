import { BaseTransformer } from '@adonisjs/core/transformers'

import type PaymentTender from '#app/payments/models/payment_tender'

export default class PaymentTenderTransformer extends BaseTransformer<PaymentTender> {
  toObject() {
    return {
      id: this.resource.id,
      currency: this.resource.currency,
      receivedAmountMinor: this.resource.receivedAmountMinor,
      exchangeRateToBase: this.resource.exchangeRateToBase,
      convertedAmountMinor: this.resource.convertedAmountMinor,
    }
  }
}
