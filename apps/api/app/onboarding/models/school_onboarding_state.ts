import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'

export type OnboardingStep =
  | 'school-profile'
  | 'branding'
  | 'school-year'
  | 'academic-structure'
  | 'operations'
  | 'team'
  | 'summary'

export type CompletedSteps = Partial<Record<OnboardingStep, Record<string, unknown>>>

export default class SchoolOnboardingState extends compose(
  BaseModel,
  WithTimestamps,
  WithPrimaryUuid,
) {
  @column() declare schoolId: string
  @column() declare status: 'in_progress' | 'completed' | 'abandoned'
  @column() declare currentStep: OnboardingStep
  @column() declare completedSteps: CompletedSteps
  @column() declare version: number
  @column() declare startedByUserId: string
  @column() declare completedByUserId: string | null
  @column.dateTime() declare startedAt: DateTime
  @column.dateTime() declare completedAt: DateTime | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
}
