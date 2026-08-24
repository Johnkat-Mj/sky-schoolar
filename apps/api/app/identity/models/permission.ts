import { BaseModel, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'

export default class Permission extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare module: string
  @column() declare action: string
  @column() declare key: string
  @column() declare description: string | null
}

