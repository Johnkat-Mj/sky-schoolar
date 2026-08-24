import { BaseTransformer } from '@adonisjs/core/transformers'

import type AcademicClass from '#app/academics/models/academic_class'

export default class AcademicClassTransformer extends BaseTransformer<AcademicClass> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'schoolYearId',
      'sectionId',
      'levelId',
      'classOptionId',
      'name',
      'room',
      'capacity',
      'headTeacherName',
      'status',
      'createdAt',
      'updatedAt',
    ])
  }
}
