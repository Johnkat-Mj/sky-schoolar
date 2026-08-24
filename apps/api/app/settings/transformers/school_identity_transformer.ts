import { BaseTransformer } from '@adonisjs/core/transformers'

import type School from '#app/tenancy/models/school'

export default class SchoolIdentityTransformer extends BaseTransformer<School> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'name',
      'legalName',
      'slug',
      'code',
      'registrationNumber',
      'email',
      'phone',
      'secondaryPhone',
      'address',
      'city',
      'province',
      'country',
      'website',
      'baseCurrency',
      'timezone',
      'defaultLocale',
      'status',
      'createdAt',
      'updatedAt',
    ])
  }
}
