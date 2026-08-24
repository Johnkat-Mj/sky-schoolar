import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'

export type BrandingRadius = 'none' | 'compact' | 'soft' | 'rounded'
export type BrandingDomainStatus = 'verified' | 'pending'

export default class SchoolBrandingSetting extends compose(
  BaseModel,
  WithTimestamps,
  WithPrimaryUuid,
) {
  @column() declare schoolId: string
  @column() declare paletteId: string | null
  @column() declare primaryColor: string
  @column() declare accentColor: string
  @column() declare radius: BrandingRadius
  @column() declare fontFamily: string
  @column() declare portalWelcome: string | null
  @column() declare domain: string | null
  @column() declare domainStatus: BrandingDomainStatus
  @column() declare logoUrl: string | null
  @column.dateTime() declare logoUpdatedAt: DateTime | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
}
