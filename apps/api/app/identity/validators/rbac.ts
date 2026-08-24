import vine from '@vinejs/vine'

const uuid = () => vine.string().uuid()
const accessScope = () => vine.enum(['all', 'selected', 'none'])

export const createSchoolValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2),
    slug: vine.string().trim().minLength(2).maxLength(80),
    legalName: vine.string().trim().nullable().optional(),
    email: vine.string().email().maxLength(254).nullable().optional(),
    phone: vine.string().trim().nullable().optional(),
    city: vine.string().trim().nullable().optional(),
    country: vine.string().trim().fixedLength(2).optional(),
    baseCurrency: vine.string().trim().fixedLength(3).optional(),
    timezone: vine.string().trim().optional(),
    defaultLocale: vine.enum(['fr', 'en', 'sw', 'ln']).optional(),
  }),
)

export const inviteUserValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).nullable().optional(),
    email: vine.string().email().maxLength(254),
    roleId: uuid().nullable().optional(),
    sectionScope: accessScope().optional(),
    sectionIds: vine.array(uuid()).optional(),
    classScope: accessScope().optional(),
    classIds: vine.array(uuid()).optional(),
  }),
)

export const acceptInvitationValidator = vine.compile(
  vine.object({
    token: vine.string().trim().minLength(32),
    password: vine.string().minLength(8).maxLength(128).confirmed({
      confirmationField: 'passwordConfirmation',
    }),
  }),
)

export const updateMembershipValidator = vine.compile(
  vine.object({
    roleId: uuid().nullable().optional(),
    status: vine.enum(['active', 'disabled']).optional(),
    sectionScope: accessScope().optional(),
    sectionIds: vine.array(uuid()).optional(),
    classScope: accessScope().optional(),
    classIds: vine.array(uuid()).optional(),
  }),
)

export const createRoleValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2),
    key: vine.string().trim().minLength(2).maxLength(80),
    description: vine.string().trim().nullable().optional(),
    permissionIds: vine.array(uuid()).optional(),
  }),
)

export const updateRoleValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).optional(),
    description: vine.string().trim().nullable().optional(),
    permissionIds: vine.array(uuid()).optional(),
  }),
)
