import { BaseTransformer } from '@adonisjs/core/transformers'

import type FeeType from '#app/billing/models/fee_type'
import FeeAssignmentTransformer from '#app/billing/transformers/fee_assignment_transformer'
import FeeScheduleEntryTransformer from '#app/billing/transformers/fee_schedule_entry_transformer'
import FeeDiscountTransformer from '#app/billing/transformers/fee_discount_transformer'

export default class FeeTypeTransformer extends BaseTransformer<FeeType> {
  toObject() {
    return {
      id: this.resource.id,
      code: this.resource.code,
      name: this.resource.name,
      description: this.resource.description,
      category: this.resource.category,
      frequency: this.resource.frequency,
      defaultAmountMinor: this.resource.defaultAmountMinor,
      currency: this.resource.currency,
      active: this.resource.active,
      mandatory: this.resource.mandatory,
      assignments: FeeAssignmentTransformer.transform(this.whenLoaded(this.resource.assignments)),
      schedule: FeeScheduleEntryTransformer.transform(this.whenLoaded(this.resource.schedule)),
      discounts: FeeDiscountTransformer.transform(this.whenLoaded(this.resource.discounts)),
      createdAt: this.resource.createdAt,
      updatedAt: this.resource.updatedAt,
    }
  }
}
