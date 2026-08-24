import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import FinancialAccount from '#app/settings/models/financial_account'

export type CashRounding = 'none' | '50-cdf' | '100-cdf'
export type PaymentMethod = 'cash' | 'bank' | 'mobile'

export default class SchoolFinanceSetting extends compose(
  BaseModel,
  WithTimestamps,
  WithPrimaryUuid,
) {
  @column() declare schoolId: string
  @column() declare defaultAccountId: string | null
  @column() declare allowMultiCurrency: boolean
  @column() declare allowPartialPayments: boolean
  @column() declare requirePaymentReference: boolean
  @column() declare autoAllocateOldest: boolean
  @column() declare cashRounding: CashRounding
  @column() declare dayCloseRequired: boolean
  @column() declare acceptedMethods: PaymentMethod[]

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => FinancialAccount, { foreignKey: 'defaultAccountId' })
  declare defaultAccount: BelongsTo<typeof FinancialAccount>
}
