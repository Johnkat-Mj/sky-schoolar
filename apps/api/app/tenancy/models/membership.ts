import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import User from '#identity/models/user'
import Role from '#identity/models/role'
import School from './school.ts'

export type AccessScope = 'all' | 'selected' | 'none'

export default class Membership extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare userId: string
  @column() declare roleId: string | null
  @column() declare status: string
  @column() declare sectionScope: AccessScope
  @column() declare classScope: AccessScope
  @column.dateTime() declare joinedAt: DateTime

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => User) declare user: BelongsTo<typeof User>
  @belongsTo(() => Role) declare role: BelongsTo<typeof Role>
}

