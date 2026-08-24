import { BaseTransformer } from '@adonisjs/core/transformers'

import type Section from '#app/academics/models/section'

export default class SectionTransformer extends BaseTransformer<Section> {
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
