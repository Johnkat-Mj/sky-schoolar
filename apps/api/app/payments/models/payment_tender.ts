import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import Payment from '#app/payments/models/payment'

export default class PaymentTender extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare paymentId: string
  @column() declare currency: string
  @column({ consume: value => Number(value) }) declare receivedAmountMinor: number
  @column({ consume: value => Number(value) }) declare exchangeRateToBase: number
  @column({ consume: value => Number(value) }) declare convertedAmountMinor: number

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => Payment) declare payment: BelongsTo<typeof Payment>
}
