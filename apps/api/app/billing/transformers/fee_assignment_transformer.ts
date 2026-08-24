import { BaseTransformer } from '@adonisjs/core/transformers'

import type FeeAssignment from '#app/billing/models/fee_assignment'

export default class FeeAssignmentTransformer extends BaseTransformer<FeeAssignment> {
  toObject() {
    return {
      id: this.resource.id,
      feeTypeId: this.resource.feeTypeId,
      scope: this.resource.scope,
      classId: this.resource.classId,
      amountMinor: this.resource.amountMinor,
      dueLabel: this.resource.dueLabel,
      startDate: this.resource.startDate.toISODate(),
      endDate: this.resource.endDate?.toISODate() ?? null,
    }
  }
}
