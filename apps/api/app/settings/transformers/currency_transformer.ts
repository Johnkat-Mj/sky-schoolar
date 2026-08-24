import { BaseTransformer } from '@adonisjs/core/transformers'

import type Currency from '#app/settings/models/currency'

export default class CurrencyTransformer extends BaseTransformer<Currency> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'code',
      'name',
      'symbol',
      'enabled',
      'isBase',
      'rateToBase',
      'decimals',
      'createdAt',
      'updatedAt',
    ])
  }
}
