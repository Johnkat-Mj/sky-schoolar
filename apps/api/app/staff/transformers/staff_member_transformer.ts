import { BaseTransformer } from '@adonisjs/core/transformers'

import type StaffMember from '#app/staff/models/staff_member'
import StaffAssignmentTransformer from '#app/staff/transformers/staff_assignment_transformer'

export default class StaffMemberTransformer extends BaseTransformer<StaffMember> {
  toObject() {
    return {
      id: this.resource.id,
      userId: this.resource.userId,
      fullName: this.resource.fullName,
      kind: this.resource.kind,
      functionTitle: this.resource.functionTitle,
      phone: this.resource.phone,
      email: this.resource.email,
      status: this.resource.status,
      hireDate: this.resource.hireDate.toISODate(),
      assignments: StaffAssignmentTransformer.transform(this.whenLoaded(this.resource.assignments)),
      createdAt: this.resource.createdAt,
      updatedAt: this.resource.updatedAt,
    }
  }
}
