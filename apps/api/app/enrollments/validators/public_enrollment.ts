import vine from '@vinejs/vine'

export const publicEnrollmentOptionsValidator = vine.compile(
  vine.object({ schoolSlug: vine.string().trim().minLength(2) }),
)

export const publicEnrollmentValidator = vine.compile(
  vine.object({
    schoolSlug: vine.string().trim().minLength(2),
    classId: vine.string().uuid(),
    requestType: vine.enum(['new', 'reenrollment', 'special']),
    matricule: vine.string().trim().nullable().optional(),
    firstName: vine.string().trim().minLength(1),
    lastName: vine.string().trim().minLength(1),
    gender: vine.enum(['F', 'M']),
    birthDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    birthPlace: vine.string().trim().nullable().optional(),
    guardianName: vine.string().trim().minLength(2),
    guardianRelation: vine.string().trim().minLength(1),
    guardianPhone: vine.string().trim().minLength(6),
    guardianEmail: vine.string().trim().email().nullable().optional(),
    address: vine.string().trim().nullable().optional(),
    note: vine.string().trim().nullable().optional(),
  }),
)

export const publicEnrollmentTrackingValidator = vine.compile(
  vine.object({
    reference: vine.string().trim().minLength(12),
    phone: vine.string().trim().minLength(6),
  }),
)
