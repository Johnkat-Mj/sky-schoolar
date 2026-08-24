import vine from '@vinejs/vine'

const preferredChannel = () => vine.enum(['whatsapp', 'sms', 'email'])

export const createGuardianValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2),
    phone: vine.string().trim().nullable().optional(),
    email: vine.string().trim().email().nullable().optional(),
    address: vine.string().trim().nullable().optional(),
    preferredChannel: preferredChannel().optional(),
    notes: vine.string().trim().nullable().optional(),
    userId: vine.string().uuid().nullable().optional(),
  }),
)

export const updateGuardianValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).optional(),
    phone: vine.string().trim().nullable().optional(),
    email: vine.string().trim().email().nullable().optional(),
    address: vine.string().trim().nullable().optional(),
    preferredChannel: preferredChannel().optional(),
    notes: vine.string().trim().nullable().optional(),
    userId: vine.string().uuid().nullable().optional(),
  }),
)
