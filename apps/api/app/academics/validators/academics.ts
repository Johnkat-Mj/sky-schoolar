import vine from '@vinejs/vine'

const uuid = () => vine.string().uuid()

export const createSchoolYearValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2),
    startDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    endDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    enrollmentStartDate: vine.date({ formats: ['YYYY-MM-DD'] }).nullable().optional(),
    enrollmentEndDate: vine.date({ formats: ['YYYY-MM-DD'] }).nullable().optional(),
    financeLocked: vine.boolean().optional(),
    note: vine.string().trim().nullable().optional(),
  }),
)

export const updateSchoolYearValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).optional(),
    startDate: vine.date({ formats: ['YYYY-MM-DD'] }).optional(),
    endDate: vine.date({ formats: ['YYYY-MM-DD'] }).optional(),
    enrollmentStartDate: vine.date({ formats: ['YYYY-MM-DD'] }).nullable().optional(),
    enrollmentEndDate: vine.date({ formats: ['YYYY-MM-DD'] }).nullable().optional(),
    financeLocked: vine.boolean().optional(),
    note: vine.string().trim().nullable().optional(),
  }),
)

export const createSectionValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2),
    code: vine.string().trim().toUpperCase().minLength(1).maxLength(20),
    description: vine.string().trim().nullable().optional(),
  }),
)

export const updateSectionValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).optional(),
    description: vine.string().trim().nullable().optional(),
    status: vine.enum(['active', 'inactive']).optional(),
  }),
)

export const createLevelValidator = vine.compile(
  vine.object({
    sectionId: uuid(),
    name: vine.string().trim().minLength(1),
    shortName: vine.string().trim().nullable().optional(),
    displayOrder: vine.number().min(1),
    nextLevelId: uuid().nullable().optional(),
    usesOptions: vine.boolean().optional(),
  }),
)

export const updateLevelValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).optional(),
    shortName: vine.string().trim().nullable().optional(),
    displayOrder: vine.number().min(1).optional(),
    nextLevelId: uuid().nullable().optional(),
    usesOptions: vine.boolean().optional(),
  }),
)

export const createClassOptionValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1),
    code: vine.string().trim().toUpperCase().minLength(1).maxLength(20),
    description: vine.string().trim().nullable().optional(),
  }),
)

export const updateClassOptionValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).optional(),
    description: vine.string().trim().nullable().optional(),
    status: vine.enum(['active', 'inactive']).optional(),
  }),
)

export const createAcademicClassValidator = vine.compile(
  vine.object({
    schoolYearId: uuid(),
    sectionId: uuid(),
    levelId: uuid(),
    classOptionId: uuid().nullable().optional(),
    name: vine.string().trim().minLength(1),
    room: vine.string().trim().nullable().optional(),
    capacity: vine.number().min(0).nullable().optional(),
    headTeacherName: vine.string().trim().nullable().optional(),
  }),
)

export const updateAcademicClassValidator = vine.compile(
  vine.object({
    classOptionId: uuid().nullable().optional(),
    name: vine.string().trim().minLength(1).optional(),
    room: vine.string().trim().nullable().optional(),
    capacity: vine.number().min(0).nullable().optional(),
    headTeacherName: vine.string().trim().nullable().optional(),
    status: vine.enum(['active', 'inactive']).optional(),
  }),
)
