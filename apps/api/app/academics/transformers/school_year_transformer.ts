import { BaseTransformer } from '@adonisjs/core/transformers'

import type SchoolYear from '#app/academics/models/school_year'

export default class SchoolYearTransformer extends BaseTransformer<SchoolYear> {
  toObject() {
    return {
      id: this.resource.id,
      name: this.resource.name,
      startDate: this.resource.startDate.toISODate(),
      endDate: this.resource.endDate.toISODate(),
      enrollmentStartDate: this.resource.enrollmentStartDate?.toISODate() ?? null,
      enrollmentEndDate: this.resource.enrollmentEndDate?.toISODate() ?? null,
      status: this.resource.status,
      financeLocked: this.resource.financeLocked,
      note: this.resource.note,
      createdAt: this.resource.createdAt,
      updatedAt: this.resource.updatedAt,
    }
  }
}
