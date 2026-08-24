import { BaseTransformer } from '@adonisjs/core/transformers'

import type ClassOption from '#app/academics/models/class_option'

export default class ClassOptionTransformer extends BaseTransformer<ClassOption> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'name',
      'code',
      'description',
      'status',
      'createdAt',
      'updatedAt',
    ])
  }
}
