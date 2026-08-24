import { BaseTransformer } from '@adonisjs/core/transformers'

import type Student from '#app/students/models/student'

export default class StudentTransformer extends BaseTransformer<Student> {
  toObject() {
    return {
      id: this.resource.id,
      matricule: this.resource.matricule,
      firstName: this.resource.firstName,
      lastName: this.resource.lastName,
      gender: this.resource.gender,
      birthDate: this.resource.birthDate.toISODate(),
      birthPlace: this.resource.birthPlace,
      status: this.resource.status,
      guardians: this.resource.guardians?.map(guardian => ({
        id: guardian.id,
        fullName: guardian.fullName,
        phone: guardian.phone,
        relation: guardian.$extras.pivot_relation,
        isPrimary: guardian.$extras.pivot_is_primary,
      })),
      createdAt: this.resource.createdAt,
      updatedAt: this.resource.updatedAt,
    }
  }
}
