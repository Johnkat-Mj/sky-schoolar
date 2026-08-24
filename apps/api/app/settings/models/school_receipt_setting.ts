import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { WithPrimaryUuid } from '#app/core/mixins/with_uuid_pk'
import { WithTimestamps } from '#app/core/mixins/with_timestamps'
import School from '#app/tenancy/models/school'

export type ReceiptFormat = 'compact' | 'a5' | 'a4'
export type ReceiptStyle = 'classic' | 'modern' | 'minimal'
export type ReceiptQrPosition = 'right' | 'bottom'
export type ReceiptPaperWidth = '80mm' | 'a5' | 'a4'

export default class SchoolReceiptSetting extends compose(
  BaseModel,
  WithTimestamps,
  WithPrimaryUuid,
) {
  @column() declare schoolId: string
  @column() declare format: ReceiptFormat
  @column() declare style: ReceiptStyle
  @column() declare prefix: string
  @column() declare numberPattern: string
  @column() declare nextNumber: number
  @column() declare header: string | null
  @column() declare footer: string | null
  @column() declare showLogo: boolean
  @column() declare showQr: boolean
  @column() declare qrPosition: ReceiptQrPosition
  @column() declare showCashier: boolean
  @column() declare showBalance: boolean
  @column() declare duplicateCopies: number
  @column() declare paperWidth: ReceiptPaperWidth

  @belongsTo(() => School) declare school: BelongsTo<typeof School>
}
