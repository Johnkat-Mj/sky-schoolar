import { BaseModel, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'

export default class AuditLog extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string | null
  @column() declare actorUserId: string | null
  @column() declare action: string
  @column() declare entityType: string
  @column() declare entityId: string | null
  @column() declare before: Record<string, unknown> | null
  @column() declare after: Record<string, unknown> | null
  @column() declare ipAddress: string | null
}
