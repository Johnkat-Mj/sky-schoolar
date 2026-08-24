import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import Payment from '#app/payments/models/payment'
import FeeScheduleEntry from '#app/billing/models/fee_schedule_entry'

export default class PaymentAllocation extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare paymentId: string
  @column() declare feeScheduleEntryId: string
  @column({ consume: value => Number(value) }) declare amountMinor: number

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => Payment) declare payment: BelongsTo<typeof Payment>
  @belongsTo(() => FeeScheduleEntry) declare feeScheduleEntry: BelongsTo<typeof FeeScheduleEntry>
}
