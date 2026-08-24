import { BaseTransformer } from '@adonisjs/core/transformers'

import type Guardian from '#app/guardians/models/guardian'

export default class GuardianTransformer extends BaseTransformer<Guardian> {
  toObject() {
    return {
      id: this.resource.id,
      userId: this.resource.userId,
      fullName: this.resource.fullName,
      phone: this.resource.phone,
      email: this.resource.email,
      address: this.resource.address,
      preferredChannel: this.resource.preferredChannel,
      notes: this.resource.notes,
      students: this.resource.students?.map(student => ({
        id: student.id,
        matricule: student.matricule,
        firstName: student.firstName,
        lastName: student.lastName,
        relation: student.$extras.pivot_relation,
        isPrimary: student.$extras.pivot_is_primary,
      })),
      createdAt: this.resource.createdAt,
      updatedAt: this.resource.updatedAt,
    }
  }
}
