import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'

export type FinancialAccountKind = 'cash' | 'bank' | 'mobile'

export default class FinancialAccount extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare name: string
  @column() declare kind: FinancialAccountKind
  @column() declare currency: string
  @column() declare reference: string | null
  @column() declare enabled: boolean

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
}
