import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import User from '#identity/models/user'
import StaffAssignment from '#app/staff/models/staff_assignment'

export type StaffKind = 'teacher' | 'administrative' | 'finance' | 'support'
export type StaffStatus = 'active' | 'on_leave' | 'inactive'

export default class StaffMember extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare userId: string | null
  @column() declare fullName: string
  @column() declare kind: StaffKind
  @column() declare functionTitle: string
  @column() declare phone: string | null
  @column() declare email: string | null
  @column() declare status: StaffStatus
  @column.date() declare hireDate: DateTime

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => User) declare user: BelongsTo<typeof User>
  @hasMany(() => StaffAssignment) declare assignments: HasMany<typeof StaffAssignment>
}
