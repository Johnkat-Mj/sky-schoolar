import vine from '@vinejs/vine'

const currencyCode = () => vine.string().trim().toUpperCase().fixedLength(3)
const amountMinor = () => vine.number().positive().withoutDecimals()

export const createPaymentValidator = vine.compile(
  vine.object({
    studentId: vine.string().uuid(),
    idempotencyKey: vine.string().trim().minLength(8).nullable().optional(),
    tenders: vine
      .array(
        vine.object({
          currency: currencyCode(),
          receivedAmountMinor: amountMinor(),
        }),
      )
      .minLength(1),
    allocations: vine
      .array(
        vine.object({
          feeScheduleEntryId: vine.string().uuid(),
          amountMinor: amountMinor(),
        }),
      )
      .minLength(1)
      .distinct('feeScheduleEntryId'),
  }),
)

export const voidPaymentValidator = vine.compile(
  vine.object({
    reason: vine.string().trim().minLength(2),
  }),
)
