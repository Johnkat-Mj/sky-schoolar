export type SchoolLocale = 'fr' | 'en' | 'sw' | 'ln'
export type RadiusScale = 'none' | 'compact' | 'soft' | 'rounded'

export interface SchoolIdentitySettings {
  id: string
  name: string
  legalName: string
  slug: string
  code: string
  registrationNumber: string
  email: string
  phone: string
  secondaryPhone: string
  address: string
  city: string
  province: string
  country: string
  website: string
  baseCurrency: string
  timezone: string
  defaultLocale: SchoolLocale
  status: string
}

export interface SchoolBrandingSettings {
  id: string
  paletteId: string | null
  primaryColor: string
  accentColor: string
  radius: RadiusScale
  fontFamily: string
  portalWelcome: string
  domain: string
  domainStatus: 'verified' | 'pending'
  logoUrl: string | null
}

export interface ReceiptSettings {
  id: string
  format: 'compact' | 'a5' | 'a4'
  style: 'classic' | 'modern' | 'minimal'
  prefix: string
  numberPattern: string
  nextNumber: number
  header: string
  footer: string
  showLogo: boolean
  showQr: boolean
  qrPosition: 'right' | 'bottom'
  showCashier: boolean
  showBalance: boolean
  duplicateCopies: number
  paperWidth: '80mm' | 'a5' | 'a4'
}

export type PaymentMethod = 'cash' | 'bank' | 'mobile'

export interface FinanceSettings {
  id: string
  defaultAccountId: string | null
  allowMultiCurrency: boolean
  allowPartialPayments: boolean
  requirePaymentReference: boolean
  autoAllocateOldest: boolean
  cashRounding: 'none' | '50-cdf' | '100-cdf'
  dayCloseRequired: boolean
  acceptedMethods: PaymentMethod[]
}

export interface FinancialAccountSetting {
  id: string
  name: string
  kind: PaymentMethod
  currency: string
  reference: string | null
  enabled: boolean
  isDefault: boolean
}

export interface UpdateSchoolIdentityInput {
  name: string
  legalName: string | null
  code: string | null
  registrationNumber: string | null
  email: string | null
  phone: string | null
  secondaryPhone: string | null
  address: string | null
  city: string | null
  province: string | null
  country: string
  website: string | null
  timezone: string
  defaultLocale: SchoolLocale
}

export interface UpdateSchoolBrandingInput {
  paletteId: string
  radius: RadiusScale
  fontFamily: string
  portalWelcome: string | null
  domain: string | null
  logoUrl: string | null
}

export interface UpdateReceiptSettingsInput {
  format: ReceiptSettings['format']
  style: ReceiptSettings['style']
  prefix: string
  numberPattern: string
  header: string | null
  footer: string | null
  showLogo: boolean
  showQr: boolean
  qrPosition: ReceiptSettings['qrPosition']
  showCashier: boolean
  showBalance: boolean
  duplicateCopies: number
  paperWidth: ReceiptSettings['paperWidth']
}
export type UpdateFinanceSettingsInput = Omit<FinanceSettings, 'id'>
