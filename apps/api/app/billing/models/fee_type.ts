import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import FeeAssignment from '#app/billing/models/fee_assignment'
import FeeScheduleEntry from '#app/billing/models/fee_schedule_entry'
import FeeDiscount from '#app/billing/models/fee_discount'

export type FeeCategory = 'enrollment' | 'tuition' | 'academic' | 'service' | 'material'
export type FeeFrequency = 'once' | 'monthly' | 'quarterly' | 'yearly'

export default class FeeType extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare code: string
  @column() declare name: string
  @column() declare description: string | null
  @column() declare category: FeeCategory
  @column() declare frequency: FeeFrequency

  /**
   * PostgreSQL `bigint` round-trips through `pg` as a string, not a number,
   * so it must be parsed explicitly on the way out.
   */
  @column({ consume: value => Number(value) }) declare defaultAmountMinor: number
  @column() declare currency: string
  @column() declare active: boolean
  @column() declare mandatory: boolean

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @hasMany(() => FeeAssignment) declare assignments: HasMany<typeof FeeAssignment>
  @hasMany(() => FeeScheduleEntry) declare schedule: HasMany<typeof FeeScheduleEntry>
  @hasMany(() => FeeDiscount) declare discounts: HasMany<typeof FeeDiscount>
}
