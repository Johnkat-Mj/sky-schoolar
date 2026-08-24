import vine from '@vinejs/vine'

const kind = () => vine.enum(['teacher', 'administrative', 'finance', 'support'])
const status = () => vine.enum(['active', 'on_leave', 'inactive'])

export const createStaffMemberValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2),
    kind: kind(),
    functionTitle: vine.string().trim().minLength(1),
    phone: vine.string().trim().nullable().optional(),
    email: vine.string().trim().email().nullable().optional(),
    hireDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    userId: vine.string().uuid().nullable().optional(),
  }),
)

export const updateStaffMemberValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).optional(),
    kind: kind().optional(),
    functionTitle: vine.string().trim().minLength(1).optional(),
    phone: vine.string().trim().nullable().optional(),
    email: vine.string().trim().email().nullable().optional(),
    status: status().optional(),
    hireDate: vine.date({ formats: ['YYYY-MM-DD'] }).optional(),
    userId: vine.string().uuid().nullable().optional(),
  }),
)

export const createStaffAssignmentValidator = vine.compile(
  vine.object({
    label: vine.string().trim().minLength(1),
    scope: vine.string().trim().minLength(1),
    startDate: vine.date({ formats: ['YYYY-MM-DD'] }),
  }),
)
