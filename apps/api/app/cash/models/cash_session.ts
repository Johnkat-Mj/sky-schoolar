import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import User from '#identity/models/user'
import FinancialAccount from '#app/settings/models/financial_account'
import CashSessionFund from '#app/cash/models/cash_session_fund'

export type CashSessionStatus = 'pending_confirmation' | 'open' | 'closed'

export default class CashSession extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare financialAccountId: string
  @column() declare cashierUserId: string
  @column() declare openedByUserId: string
  @column() declare status: CashSessionStatus
  @column.dateTime() declare confirmedAt: DateTime | null
  @column.dateTime() declare closedAt: DateTime | null
  @column() declare note: string | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => FinancialAccount) declare financialAccount: BelongsTo<typeof FinancialAccount>
  @belongsTo(() => User, { foreignKey: 'cashierUserId' }) declare cashier: BelongsTo<typeof User>
  @hasMany(() => CashSessionFund) declare funds: HasMany<typeof CashSessionFund>
}
