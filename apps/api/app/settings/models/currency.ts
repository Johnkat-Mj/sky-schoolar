import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'

export default class Currency extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare code: string
  @column() declare name: string
  @column() declare symbol: string
  @column() declare enabled: boolean
  @column() declare isBase: boolean

  /**
   * PostgreSQL `numeric` round-trips through `pg` as a string, not a number,
   * so it must be parsed explicitly on the way out.
   */
  @column({ consume: value => Number(value) }) declare rateToBase: number
  @column() declare decimals: number

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
}
