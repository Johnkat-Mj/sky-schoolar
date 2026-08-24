import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import CashSession from '#app/cash/models/cash_session'
import Student from '#app/students/models/student'
import PaymentTender from '#app/payments/models/payment_tender'
import PaymentAllocation from '#app/payments/models/payment_allocation'

export type PaymentStatus = 'completed' | 'voided'

export default class Payment extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare cashSessionId: string
  @column() declare studentId: string
  @column() declare receiptNumber: string
  @column() declare status: PaymentStatus
  @column() declare voidReason: string | null
  @column() declare idempotencyKey: string | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => CashSession) declare cashSession: BelongsTo<typeof CashSession>
  @belongsTo(() => Student) declare student: BelongsTo<typeof Student>
  @hasMany(() => PaymentTender) declare tenders: HasMany<typeof PaymentTender>
  @hasMany(() => PaymentAllocation) declare allocations: HasMany<typeof PaymentAllocation>
}
