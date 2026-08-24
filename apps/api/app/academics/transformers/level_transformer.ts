import { BaseTransformer } from '@adonisjs/core/transformers'

import type Level from '#app/academics/models/level'

export default class LevelTransformer extends BaseTransformer<Level> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'sectionId',
      'name',
      'shortName',
      'displayOrder',
      'nextLevelId',
      'usesOptions',
      'createdAt',
      'updatedAt',
    ])
  }
}
