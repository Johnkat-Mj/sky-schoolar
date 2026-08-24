import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'
import Membership from '#app/tenancy/models/membership'

export type MembershipInvitationStatus = 'pending' | 'accepted' | 'revoked'

export default class MembershipInvitation extends compose(
  BaseModel,
  WithTimestamps,
  WithPrimaryUuid,
) {
  @column() declare schoolId: string
  @column() declare membershipId: string
  @column() declare email: string
  @column({ serializeAs: null }) declare tokenHash: string
  @column() declare status: MembershipInvitationStatus
  @column.dateTime() declare expiresAt: DateTime
  @column.dateTime() declare acceptedAt: DateTime | null
  @column.dateTime() declare revokedAt: DateTime | null

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
  @belongsTo(() => Membership) declare membership: BelongsTo<typeof Membership>
}
