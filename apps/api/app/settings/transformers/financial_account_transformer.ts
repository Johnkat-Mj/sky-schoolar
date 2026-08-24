import { BaseTransformer } from '@adonisjs/core/transformers'

import type FinancialAccount from '#app/settings/models/financial_account'

/**
 * `isDefault` is not a column: it is derived by comparing the account id to
 * `school_finance_settings.default_account_id`, the single source of truth,
 * so the two can never drift out of sync.
 */
export default class FinancialAccountTransformer extends BaseTransformer<FinancialAccount> {
  constructor(
    resource: FinancialAccount,
    private defaultAccountId: string | null = null,
  ) {
    super(resource)
  }

  toObject() {
    return {
      ...this.pick(this.resource, [
        'id',
        'name',
        'kind',
        'currency',
        'reference',
        'enabled',
        'createdAt',
        'updatedAt',
      ]),
      isDefault: this.resource.id === this.defaultAccountId,
    }
  }
}
