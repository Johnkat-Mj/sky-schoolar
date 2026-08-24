import { BaseTransformer } from '@adonisjs/core/transformers'

import type FeeScheduleEntry from '#app/billing/models/fee_schedule_entry'

export default class FeeScheduleEntryTransformer extends BaseTransformer<FeeScheduleEntry> {
  toObject() {
    return {
      id: this.resource.id,
      feeTypeId: this.resource.feeTypeId,
      label: this.resource.label,
      dueDate: this.resource.dueDate.toISODate(),
      amountMinor: this.resource.amountMinor,
    }
  }
}
