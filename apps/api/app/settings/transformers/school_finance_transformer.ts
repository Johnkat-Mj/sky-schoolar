import { BaseTransformer } from '@adonisjs/core/transformers'

import type SchoolFinanceSetting from '#app/settings/models/school_finance_setting'

export default class SchoolFinanceTransformer extends BaseTransformer<SchoolFinanceSetting> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'defaultAccountId',
      'allowMultiCurrency',
      'allowPartialPayments',
      'requirePaymentReference',
      'autoAllocateOldest',
      'cashRounding',
      'dayCloseRequired',
      'acceptedMethods',
      'createdAt',
      'updatedAt',
    ])
  }
}
