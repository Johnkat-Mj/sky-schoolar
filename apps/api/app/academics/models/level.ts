import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import Section from '#app/academics/models/section'

export default class Level extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare sectionId: string
  @column() declare name: string
  @column() declare shortName: string | null
  @column() declare displayOrder: number
  @column() declare nextLevelId: string | null
  @column() declare usesOptions: boolean

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => Section) declare section: BelongsTo<typeof Section>
  @belongsTo(() => Level, { foreignKey: 'nextLevelId' }) declare nextLevel: BelongsTo<typeof Level>
}
