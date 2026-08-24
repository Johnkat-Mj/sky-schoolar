import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import FeeType from '#app/billing/models/fee_type'

export default class FeeScheduleEntry extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare feeTypeId: string
  @column() declare label: string
  @column.date() declare dueDate: DateTime
  @column({ consume: value => Number(value) }) declare amountMinor: number

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => FeeType) declare feeType: BelongsTo<typeof FeeType>
}
