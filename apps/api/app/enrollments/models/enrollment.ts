import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import SchoolYear from '#app/academics/models/school_year'
import AcademicClass from '#app/academics/models/academic_class'
import Student from '#app/students/models/student'
import Guardian from '#app/guardians/models/guardian'

export type EnrollmentRequestType = 'new' | 'reenrollment' | 'special'
export type EnrollmentStatus = 'draft' | 'pending' | 'validated' | 'rejected' | 'active'

export default class Enrollment extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare schoolYearId: string
  @column() declare studentId: string
  @column() declare classId: string
  @column() declare guardianId: string | null
  @column() declare requestType: EnrollmentRequestType
  @column() declare status: EnrollmentStatus
  @column() declare note: string | null
  @column() declare publicReference: string | null
  @column() declare submittedFromPublic: boolean

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => SchoolYear) declare schoolYear: BelongsTo<typeof SchoolYear>
  @belongsTo(() => Student) declare student: BelongsTo<typeof Student>
  @belongsTo(() => AcademicClass, { foreignKey: 'classId' }) declare class: BelongsTo<
    typeof AcademicClass
  >
  @belongsTo(() => Guardian) declare guardian: BelongsTo<typeof Guardian>
}
