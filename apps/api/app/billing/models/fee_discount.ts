import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import FeeType from '#app/billing/models/fee_type'

export type FeeDiscountKind = 'percentage' | 'fixed'

export default class FeeDiscount extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare feeTypeId: string
  @column() declare name: string
  @column() declare kind: FeeDiscountKind
  @column({ consume: value => Number(value) }) declare value: number
  @column() declare active: boolean

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => FeeType) declare feeType: BelongsTo<typeof FeeType>
}
