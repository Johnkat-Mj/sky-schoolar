import { defaultBrandingPaletteId } from '@schoolar/shared'
import type {
  FinanceSettings,
  FinancialAccountSetting,
  ReceiptSettings,
  SchoolBrandingSettings,
  SchoolIdentitySettings,
  UpdateFinanceSettingsInput,
  UpdateReceiptSettingsInput,
  UpdateSchoolBrandingInput,
  UpdateSchoolIdentityInput,
} from './types'

export type ApiSchoolIdentity = Omit<
  SchoolIdentitySettings,
  | 'legalName'
  | 'code'
  | 'registrationNumber'
  | 'email'
  | 'phone'
  | 'secondaryPhone'
  | 'address'
  | 'city'
  | 'province'
  | 'website'
> & {
  legalName: string | null
  code: string | null
  registrationNumber: string | null
  email: string | null
  phone: string | null
  secondaryPhone: string | null
  address: string | null
  city: string | null
  province: string | null
  website: string | null
}

export type ApiSchoolBranding = Omit<SchoolBrandingSettings, 'portalWelcome' | 'domain'> & {
  portalWelcome: string | null
  domain: string | null
}

export type ApiReceiptSettings = Omit<ReceiptSettings, 'header' | 'footer'> & {
  header: string | null
  footer: string | null
}

export type ApiFinanceSettings = FinanceSettings
export type ApiFinancialAccount = FinancialAccountSetting

const text = (value: string | null) => value ?? ''
const nullable = (value: string) => value.trim() || null

export function mapSchoolIdentity(value: ApiSchoolIdentity): SchoolIdentitySettings {
  return {
    ...value,
    legalName: text(value.legalName),
    code: text(value.code),
    registrationNumber: text(value.registrationNumber),
    email: text(value.email),
    phone: text(value.phone),
    secondaryPhone: text(value.secondaryPhone),
    address: text(value.address),
    city: text(value.city),
    province: text(value.province),
    website: text(value.website),
  }
}

export function toSchoolIdentityPayload(value: SchoolIdentitySettings): UpdateSchoolIdentityInput {
  return {
    name: value.name.trim(),
    legalName: nullable(value.legalName),
    code: nullable(value.code),
    registrationNumber: nullable(value.registrationNumber),
    email: nullable(value.email),
    phone: nullable(value.phone),
    secondaryPhone: nullable(value.secondaryPhone),
    address: nullable(value.address),
    city: nullable(value.city),
    province: nullable(value.province),
    country: value.country.trim().toUpperCase(),
    website: nullable(value.website),
    timezone: value.timezone,
    defaultLocale: value.defaultLocale,
  }
}

export function mapSchoolBranding(value: ApiSchoolBranding): SchoolBrandingSettings {
  return { ...value, portalWelcome: text(value.portalWelcome), domain: text(value.domain) }
}

export function toSchoolBrandingPayload(value: SchoolBrandingSettings): UpdateSchoolBrandingInput {
  return {
    paletteId: value.paletteId ?? defaultBrandingPaletteId,
    radius: value.radius,
    fontFamily: value.fontFamily,
    portalWelcome: nullable(value.portalWelcome),
    domain: nullable(value.domain),
    logoUrl: value.logoUrl,
  }
}

export function mapReceiptSettings(value: ApiReceiptSettings): ReceiptSettings {
  return { ...value, header: text(value.header), footer: text(value.footer) }
}

export function toReceiptSettingsPayload(value: ReceiptSettings): UpdateReceiptSettingsInput {
  return {
    format: value.format,
    style: value.style,
    prefix: value.prefix.trim().toUpperCase(),
    numberPattern: value.numberPattern.trim(),
    header: nullable(value.header),
    footer: nullable(value.footer),
    showLogo: value.showLogo,
    showQr: value.showQr,
    qrPosition: value.qrPosition,
    showCashier: value.showCashier,
    showBalance: value.showBalance,
    duplicateCopies: value.duplicateCopies,
    paperWidth: value.paperWidth,
  }
}

export function mapFinanceSettings(value: ApiFinanceSettings): FinanceSettings {
  return value
}

export function toFinanceSettingsPayload(value: FinanceSettings): UpdateFinanceSettingsInput {
  return {
    defaultAccountId: value.defaultAccountId,
    allowMultiCurrency: value.allowMultiCurrency,
    allowPartialPayments: value.allowPartialPayments,
    requirePaymentReference: value.requirePaymentReference,
    autoAllocateOldest: value.autoAllocateOldest,
    cashRounding: value.cashRounding,
    dayCloseRequired: value.dayCloseRequired,
    acceptedMethods: value.acceptedMethods,
  }
}

export function mapFinancialAccount(value: ApiFinancialAccount): FinancialAccountSetting {
  return value
}
