import { BaseTransformer } from '@adonisjs/core/transformers'

import type SchoolBrandingSetting from '#app/settings/models/school_branding_setting'

export default class SchoolBrandingTransformer extends BaseTransformer<SchoolBrandingSetting> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'paletteId',
      'primaryColor',
      'accentColor',
      'radius',
      'fontFamily',
      'portalWelcome',
      'domain',
      'domainStatus',
      'logoUrl',
      'logoUpdatedAt',
      'createdAt',
      'updatedAt',
    ])
  }
}
