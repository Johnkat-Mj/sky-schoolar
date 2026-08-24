import vine from '@vinejs/vine'

const uuid = () => vine.string().uuid()
const currencyCode = () => vine.string().trim().toUpperCase().fixedLength(3)
const amountMinor = () => vine.number().positive().withoutDecimals()

export const createFeeTypeValidator = vine.compile(
  vine.object({
    code: vine.string().trim().toUpperCase().minLength(1).maxLength(30),
    name: vine.string().trim().minLength(1),
    description: vine.string().trim().nullable().optional(),
    category: vine.enum(['enrollment', 'tuition', 'academic', 'service', 'material']),
    frequency: vine.enum(['once', 'monthly', 'quarterly', 'yearly']),
    defaultAmountMinor: amountMinor(),
    currency: currencyCode(),
    mandatory: vine.boolean().optional(),
  }),
)

export const updateFeeTypeValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).optional(),
    description: vine.string().trim().nullable().optional(),
    category: vine.enum(['enrollment', 'tuition', 'academic', 'service', 'material']).optional(),
    frequency: vine.enum(['once', 'monthly', 'quarterly', 'yearly']).optional(),
    defaultAmountMinor: amountMinor().optional(),
    active: vine.boolean().optional(),
    mandatory: vine.boolean().optional(),
  }),
)

export const createFeeAssignmentValidator = vine.compile(
  vine.object({
    scope: vine.enum(['school', 'class']),
    classId: uuid().nullable().optional(),
    amountMinor: amountMinor(),
    dueLabel: vine.string().trim().nullable().optional(),
    startDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    endDate: vine.date({ formats: ['YYYY-MM-DD'] }).nullable().optional(),
  }),
)

export const updateFeeAssignmentValidator = vine.compile(
  vine.object({
    amountMinor: amountMinor().optional(),
    dueLabel: vine.string().trim().nullable().optional(),
    startDate: vine.date({ formats: ['YYYY-MM-DD'] }).optional(),
    endDate: vine.date({ formats: ['YYYY-MM-DD'] }).nullable().optional(),
  }),
)

export const createFeeScheduleEntryValidator = vine.compile(
  vine.object({
    label: vine.string().trim().minLength(1),
    dueDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    amountMinor: amountMinor(),
  }),
)

export const updateFeeScheduleEntryValidator = vine.compile(
  vine.object({
    label: vine.string().trim().minLength(1).optional(),
    dueDate: vine.date({ formats: ['YYYY-MM-DD'] }).optional(),
    amountMinor: amountMinor().optional(),
  }),
)

export const createFeeDiscountValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1),
    kind: vine.enum(['percentage', 'fixed']),
    value: amountMinor(),
  }),
)

export const updateFeeDiscountValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).optional(),
    value: amountMinor().optional(),
    active: vine.boolean().optional(),
  }),
)

export const grantFeeDiscountValidator = vine.compile(
  vine.object({
    studentId: uuid(),
  }),
)
