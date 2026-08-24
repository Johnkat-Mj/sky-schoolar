import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import Membership from './membership.ts'
import Role from '#identity/models/role'

export default class School extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare name: string
  @column() declare legalName: string | null
  @column() declare slug: string
  @column() declare code: string | null
  @column() declare registrationNumber: string | null
  @column() declare email: string | null
  @column() declare phone: string | null
  @column() declare secondaryPhone: string | null
  @column() declare address: string | null
  @column() declare city: string | null
  @column() declare province: string | null
  @column() declare country: string
  @column() declare website: string | null
  @column() declare baseCurrency: string
  @column() declare timezone: string
  @column() declare defaultLocale: string
  @column() declare status: string
  @column.dateTime() declare onboardingCompletedAt: DateTime | null

  @hasMany(() => Membership) declare memberships: HasMany<typeof Membership>
  @hasMany(() => Role) declare roles: HasMany<typeof Role>
}
