import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import FeeType from '#app/billing/models/fee_type'
import AcademicClass from '#app/academics/models/academic_class'

export type FeeAssignmentScope = 'school' | 'class'

export default class FeeAssignment extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare feeTypeId: string
  @column() declare scope: FeeAssignmentScope
  @column() declare classId: string | null
  @column({ consume: value => Number(value) }) declare amountMinor: number
  @column() declare dueLabel: string | null
  @column.date() declare startDate: DateTime
  @column.date() declare endDate: DateTime | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => FeeType) declare feeType: BelongsTo<typeof FeeType>
  @belongsTo(() => AcademicClass, { foreignKey: 'classId' }) declare class: BelongsTo<typeof AcademicClass>
}
