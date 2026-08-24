import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import User from '#identity/models/user'

export default class UserSession extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare userId: string
  @column() declare sessionId: string
  @column() declare ipAddress: string | null
  @column() declare userAgent: string | null
  @column.dateTime() declare lastSeenAt: DateTime
  @column.dateTime() declare expiresAt: DateTime
  @column.dateTime() declare revokedAt: DateTime | null

  @belongsTo(() => User) declare user: BelongsTo<typeof User>
}
