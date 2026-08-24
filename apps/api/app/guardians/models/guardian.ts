import { BaseModel, belongsTo, column, manyToMany } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import User from '#identity/models/user'
import Student from '#app/students/models/student'

export type GuardianPreferredChannel = 'whatsapp' | 'sms' | 'email'

export default class Guardian extends compose(BaseModel, WithTimestamps, WithPrimaryUuid) {
  @column() declare schoolId: string
  @column() declare userId: string | null
  @column() declare fullName: string
  @column() declare phone: string | null
  @column() declare email: string | null
  @column() declare address: string | null
  @column() declare preferredChannel: GuardianPreferredChannel
  @column() declare notes: string | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => User) declare user: BelongsTo<typeof User>
  @manyToMany(() => Student, {
    pivotTable: 'student_guardians',
    pivotColumns: ['relation', 'is_primary'],
    pivotTimestamps: true,
  })
  declare students: ManyToMany<typeof Student>
}
