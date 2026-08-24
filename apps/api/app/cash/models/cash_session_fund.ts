import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import CashSession from '#app/cash/models/cash_session'

export default class CashSessionFund extends compose(BaseModel, WithTimestamps) {
  @column() declare schoolId: string
  @column({ isPrimary: true }) declare cashSessionId: string
  @column({ isPrimary: true }) declare currency: string
  @column({ consume: value => Number(value) }) declare expectedAmountMinor: number
  @column({ consume: value => (value === null ? null : Number(value)) }) declare physicalAmountMinor: number | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => CashSession) declare cashSession: BelongsTo<typeof CashSession>
}
