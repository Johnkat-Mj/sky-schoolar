import { BaseTransformer } from '@adonisjs/core/transformers'

import type StaffAssignment from '#app/staff/models/staff_assignment'

export default class StaffAssignmentTransformer extends BaseTransformer<StaffAssignment> {
  toObject() {
    return {
      id: this.resource.id,
      label: this.resource.label,
      scope: this.resource.scope,
      startDate: this.resource.startDate.toISODate(),
    }
  }
}
