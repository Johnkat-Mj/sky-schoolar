import { BaseTransformer } from '@adonisjs/core/transformers'

import type CashSessionFund from '#app/cash/models/cash_session_fund'

export default class CashSessionFundTransformer extends BaseTransformer<CashSessionFund> {
  toObject() {
    const variance =
      this.resource.physicalAmountMinor === null
        ? null
        : this.resource.physicalAmountMinor - this.resource.expectedAmountMinor

    return {
      currency: this.resource.currency,
      expectedAmountMinor: this.resource.expectedAmountMinor,
      physicalAmountMinor: this.resource.physicalAmountMinor,
      varianceMinor: variance,
    }
  }
}
