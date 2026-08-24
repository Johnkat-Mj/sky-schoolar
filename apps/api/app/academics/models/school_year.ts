import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'

export type SchoolYearStatus = 'planned' | 'active' | 'closed'

export default class SchoolYear extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare name: string
  @column.date() declare startDate: DateTime
  @column.date() declare endDate: DateTime
  @column.date() declare enrollmentStartDate: DateTime | null
  @column.date() declare enrollmentEndDate: DateTime | null
  @column() declare status: SchoolYearStatus
  @column() declare financeLocked: boolean
  @column() declare note: string | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
}
