import vine from '@vinejs/vine'
import { brandingPaletteIds } from '@schoolar/shared'

const version = () => vine.number().min(1)

export const schoolProfileStepValidator = vine.compile(
  vine.object({
    version: version(),
    name: vine.string().trim().minLength(2),
    legalName: vine.string().trim().nullable().optional(),
    email: vine.string().email().maxLength(254).nullable().optional(),
    phone: vine.string().trim().nullable().optional(),
    address: vine.string().trim().nullable().optional(),
    city: vine.string().trim().nullable().optional(),
    province: vine.string().trim().nullable().optional(),
    country: vine.string().trim().fixedLength(2),
    timezone: vine.string().trim(),
    defaultLocale: vine.enum(['fr', 'en', 'sw', 'ln']),
  }),
)

export const brandingStepValidator = vine.compile(
  vine.object({
    version: version(),
    logoUrl: vine.string().trim().url().nullable().optional(),
    paletteId: vine.enum(brandingPaletteIds),
    radius: vine.enum(['none', 'compact', 'soft', 'rounded']),
  }),
)

export const schoolYearStepValidator = vine.compile(
  vine.object({
    version: version(),
    name: vine.string().trim().minLength(2),
    startDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    endDate: vine.date({ formats: ['YYYY-MM-DD'] }),
  }),
)

export const academicStructureStepValidator = vine.compile(
  vine.object({
    version: version(),
    preset: vine.enum(['rdc-primary', 'custom']),
    sectionName: vine.string().trim().minLength(2).optional(),
    levelName: vine.string().trim().minLength(1).optional(),
    className: vine.string().trim().minLength(1).optional(),
  }),
)

export const operationsStepValidator = vine.compile(
  vine.object({
    version: version(),
    receiptPrefix: vine.string().trim().toUpperCase().minLength(1).maxLength(10),
    acceptedMethods: vine
      .array(vine.enum(['cash', 'bank', 'mobile']))
      .minLength(1)
      .distinct(),
    createMainAccount: vine.boolean(),
    accountName: vine.string().trim().minLength(1).optional(),
  }),
)

export const invitationStepValidator = vine.compile(
  vine.object({
    version: version(),
    fullName: vine.string().trim().minLength(2).nullable().optional(),
    email: vine.string().email().maxLength(254),
    roleId: vine.string().uuid(),
  }),
)

export const completeOnboardingValidator = vine.compile(vine.object({ version: version() }))
