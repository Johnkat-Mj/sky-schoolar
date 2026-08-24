import { BaseTransformer } from '@adonisjs/core/transformers'

import type Enrollment from '#app/enrollments/models/enrollment'

export default class EnrollmentTransformer extends BaseTransformer<Enrollment> {
  toObject() {
    return {
      id: this.resource.id,
      schoolYearId: this.resource.schoolYearId,
      studentId: this.resource.studentId,
      classId: this.resource.classId,
      guardianId: this.resource.guardianId,
      requestType: this.resource.requestType,
      status: this.resource.status,
      note: this.resource.note,
      publicReference: this.resource.publicReference,
      submittedFromPublic: this.resource.submittedFromPublic,
      student: this.resource.student
        ? {
            id: this.resource.student.id,
            matricule: this.resource.student.matricule,
            firstName: this.resource.student.firstName,
            lastName: this.resource.student.lastName,
          }
        : undefined,
      class: this.resource.class
        ? {
            id: this.resource.class.id,
            name: this.resource.class.name,
          }
        : undefined,
      guardian: this.resource.guardian
        ? {
            id: this.resource.guardian.id,
            fullName: this.resource.guardian.fullName,
            phone: this.resource.guardian.phone,
          }
        : undefined,
      createdAt: this.resource.createdAt,
      updatedAt: this.resource.updatedAt,
    }
  }
}
