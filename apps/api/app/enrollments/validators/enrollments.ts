import vine from '@vinejs/vine'

export const createEnrollmentValidator = vine.compile(
  vine.object({
    schoolYearId: vine.string().uuid(),
    studentId: vine.string().uuid(),
    classId: vine.string().uuid(),
    guardianId: vine.string().uuid().nullable().optional(),
    requestType: vine.enum(['new', 'reenrollment', 'special']).optional(),
    note: vine.string().trim().nullable().optional(),
  }),
)

export const updateEnrollmentValidator = vine.compile(
  vine.object({
    classId: vine.string().uuid().optional(),
    guardianId: vine.string().uuid().nullable().optional(),
    note: vine.string().trim().nullable().optional(),
  }),
)

export const transitionEnrollmentValidator = vine.compile(
  vine.object({
    action: vine.enum(['submit', 'validate', 'reject', 'activate']),
  }),
)
