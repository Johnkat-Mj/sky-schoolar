import { BaseTransformer } from '@adonisjs/core/transformers'

import type CashSession from '#app/cash/models/cash_session'
import CashSessionFundTransformer from '#app/cash/transformers/cash_session_fund_transformer'

export default class CashSessionTransformer extends BaseTransformer<CashSession> {
  toObject() {
    return {
      id: this.resource.id,
      financialAccountId: this.resource.financialAccountId,
      cashierUserId: this.resource.cashierUserId,
      openedByUserId: this.resource.openedByUserId,
      status: this.resource.status,
      confirmedAt: this.resource.confirmedAt,
      closedAt: this.resource.closedAt,
      note: this.resource.note,
      funds: CashSessionFundTransformer.transform(this.whenLoaded(this.resource.funds)),
      createdAt: this.resource.createdAt,
      updatedAt: this.resource.updatedAt,
    }
  }
}
