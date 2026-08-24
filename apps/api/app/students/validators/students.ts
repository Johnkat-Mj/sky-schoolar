import vine from '@vinejs/vine'

export const createStudentValidator = vine.compile(
  vine.object({
    matricule: vine.string().trim().minLength(1),
    firstName: vine.string().trim().minLength(1),
    lastName: vine.string().trim().minLength(1),
    gender: vine.enum(['F', 'M']),
    birthDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    birthPlace: vine.string().trim().nullable().optional(),
  }),
)

export const updateStudentValidator = vine.compile(
  vine.object({
    matricule: vine.string().trim().minLength(1).optional(),
    firstName: vine.string().trim().minLength(1).optional(),
    lastName: vine.string().trim().minLength(1).optional(),
    gender: vine.enum(['F', 'M']).optional(),
    birthDate: vine.date({ formats: ['YYYY-MM-DD'] }).optional(),
    birthPlace: vine.string().trim().nullable().optional(),
    status: vine.enum(['active', 'inactive']).optional(),
  }),
)

export const linkGuardianValidator = vine.compile(
  vine.object({
    guardianId: vine.string().uuid(),
    relation: vine.string().trim().minLength(1),
    isPrimary: vine.boolean().optional(),
  }),
)

export const updateGuardianLinkValidator = vine.compile(
  vine.object({
    relation: vine.string().trim().minLength(1).optional(),
    isPrimary: vine.boolean().optional(),
  }),
)
