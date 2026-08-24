import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import SchoolYear from '#app/academics/models/school_year'
import Section from '#app/academics/models/section'
import Level from '#app/academics/models/level'
import ClassOption from '#app/academics/models/class_option'

export type AcademicClassStatus = 'active' | 'inactive'

export default class AcademicClass extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  /**
   * Lucid infers `academic_classes` from the class name; the actual table is
   * `classes` (named for the resource, not the model).
   */
  static table = 'classes'

  @column() declare schoolId: string
  @column() declare schoolYearId: string
  @column() declare sectionId: string
  @column() declare levelId: string
  @column() declare classOptionId: string | null
  @column() declare name: string
  @column() declare room: string | null
  @column() declare capacity: number | null
  @column() declare headTeacherName: string | null
  @column() declare status: AcademicClassStatus

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => SchoolYear) declare schoolYear: BelongsTo<typeof SchoolYear>
  @belongsTo(() => Section) declare section: BelongsTo<typeof Section>
  @belongsTo(() => Level) declare level: BelongsTo<typeof Level>
  @belongsTo(() => ClassOption) declare classOption: BelongsTo<typeof ClassOption>
}
