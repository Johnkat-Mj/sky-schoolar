import { BaseTransformer } from '@adonisjs/core/transformers'

import type FeeDiscount from '#app/billing/models/fee_discount'

export default class FeeDiscountTransformer extends BaseTransformer<FeeDiscount> {
  toObject() {
    return {
      id: this.resource.id,
      feeTypeId: this.resource.feeTypeId,
      name: this.resource.name,
      kind: this.resource.kind,
      value: this.resource.value,
      active: this.resource.active,
    }
  }
}
