import vine from '@vinejs/vine'
import { brandingPaletteIds } from '@schoolar/shared'

const currencyCode = () => vine.string().trim().toUpperCase().fixedLength(3)

export const updateSchoolIdentityValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).optional(),
    legalName: vine.string().trim().nullable().optional(),
    code: vine.string().trim().nullable().optional(),
    registrationNumber: vine.string().trim().nullable().optional(),
    email: vine.string().email().maxLength(254).nullable().optional(),
    phone: vine.string().trim().nullable().optional(),
    secondaryPhone: vine.string().trim().nullable().optional(),
    address: vine.string().trim().nullable().optional(),
    city: vine.string().trim().nullable().optional(),
    province: vine.string().trim().nullable().optional(),
    country: vine.string().trim().fixedLength(2).optional(),
    website: vine.string().trim().url().nullable().optional(),
    timezone: vine.string().trim().optional(),
    defaultLocale: vine.enum(['fr', 'en', 'sw', 'ln']).optional(),
  }),
)

export const updateBrandingValidator = vine.compile(
  vine.object({
    paletteId: vine.enum(brandingPaletteIds).optional(),
    radius: vine.enum(['none', 'compact', 'soft', 'rounded']).optional(),
    fontFamily: vine.string().trim().minLength(1).optional(),
    portalWelcome: vine.string().trim().nullable().optional(),
    domain: vine.string().trim().nullable().optional(),
    logoUrl: vine.string().trim().url().nullable().optional(),
  }),
)

export const updateReceiptSettingsValidator = vine.compile(
  vine.object({
    format: vine.enum(['compact', 'a5', 'a4']).optional(),
    style: vine.enum(['classic', 'modern', 'minimal']).optional(),
    prefix: vine.string().trim().toUpperCase().minLength(1).maxLength(10).optional(),
    numberPattern: vine.string().trim().minLength(1).optional(),
    header: vine.string().trim().nullable().optional(),
    footer: vine.string().trim().nullable().optional(),
    showLogo: vine.boolean().optional(),
    showQr: vine.boolean().optional(),
    qrPosition: vine.enum(['right', 'bottom']).optional(),
    showCashier: vine.boolean().optional(),
    showBalance: vine.boolean().optional(),
    duplicateCopies: vine.number().min(1).max(5).optional(),
    paperWidth: vine.enum(['80mm', 'a5', 'a4']).optional(),
  }),
)

export const updateFinanceSettingsValidator = vine.compile(
  vine.object({
    defaultAccountId: vine.string().uuid().nullable().optional(),
    allowMultiCurrency: vine.boolean().optional(),
    allowPartialPayments: vine.boolean().optional(),
    requirePaymentReference: vine.boolean().optional(),
    autoAllocateOldest: vine.boolean().optional(),
    cashRounding: vine.enum(['none', '50-cdf', '100-cdf']).optional(),
    dayCloseRequired: vine.boolean().optional(),
    acceptedMethods: vine
      .array(vine.enum(['cash', 'bank', 'mobile']))
      .minLength(1)
      .distinct()
      .optional(),
  }),
)

export const createCurrencyValidator = vine.compile(
  vine.object({
    code: currencyCode(),
    name: vine.string().trim().minLength(1),
    symbol: vine.string().trim().minLength(1).maxLength(5),
    enabled: vine.boolean().optional(),
    rateToBase: vine.number().positive(),
    decimals: vine.number().min(0).max(6).optional(),
  }),
)

export const updateCurrencyValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).optional(),
    symbol: vine.string().trim().minLength(1).maxLength(5).optional(),
    enabled: vine.boolean().optional(),
    rateToBase: vine.number().positive().optional(),
    decimals: vine.number().min(0).max(6).optional(),
  }),
)

export const createFinancialAccountValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1),
    kind: vine.enum(['cash', 'bank', 'mobile']),
    currency: currencyCode(),
    reference: vine.string().trim().nullable().optional(),
    enabled: vine.boolean().optional(),
    isDefault: vine.boolean().optional(),
  }),
)

export const updateFinancialAccountValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).optional(),
    kind: vine.enum(['cash', 'bank', 'mobile']).optional(),
    currency: currencyCode().optional(),
    reference: vine.string().trim().nullable().optional(),
    enabled: vine.boolean().optional(),
    isDefault: vine.boolean().optional(),
  }),
)
