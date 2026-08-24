import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import StaffMember from '#app/staff/models/staff_member'

export default class StaffAssignment extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare staffMemberId: string
  @column() declare label: string
  @column() declare scope: string
  @column.date() declare startDate: DateTime

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => StaffMember) declare staffMember: BelongsTo<typeof StaffMember>
}
