import vine from '@vinejs/vine'

const currencyCode = () => vine.string().trim().toUpperCase().fixedLength(3)
const amountMinor = () => vine.number().min(0).withoutDecimals()

export const openCashSessionValidator = vine.compile(
  vine.object({
    financialAccountId: vine.string().uuid(),
    cashierUserId: vine.string().uuid(),
    note: vine.string().trim().nullable().optional(),
    openingFunds: vine
      .array(
        vine.object({
          currency: currencyCode(),
          expectedAmountMinor: amountMinor(),
        }),
      )
      .minLength(1)
      .distinct('currency'),
  }),
)

export const closeCashSessionValidator = vine.compile(
  vine.object({
    note: vine.string().trim().nullable().optional(),
    closingCounts: vine
      .array(
        vine.object({
          currency: currencyCode(),
          physicalAmountMinor: amountMinor(),
        }),
      )
      .minLength(1)
      .distinct('currency'),
  }),
)
