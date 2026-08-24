import { BaseModel, belongsTo, column, manyToMany } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import Guardian from '#app/guardians/models/guardian'

export type StudentGender = 'F' | 'M'
export type StudentStatus = 'active' | 'inactive'

export default class Student extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare matricule: string
  @column() declare firstName: string
  @column() declare lastName: string
  @column() declare gender: StudentGender
  @column.date() declare birthDate: DateTime
  @column() declare birthPlace: string | null
  @column() declare status: StudentStatus

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @manyToMany(() => Guardian, {
    pivotTable: 'student_guardians',
    pivotColumns: ['relation', 'is_primary'],
    pivotTimestamps: true,
  })
  declare guardians: ManyToMany<typeof Guardian>
}
