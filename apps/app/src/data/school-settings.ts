export type ReceiptFormat = 'compact' | 'a5' | 'a4'
export type ReceiptQrPosition = 'right' | 'bottom'
export type FinancialAccountKind = 'cash' | 'bank' | 'mobile'

export interface SchoolIdentitySettings {
  name: string
  legalName: string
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
  timezone: string
  language: string
}

export interface SchoolBrandingSettings {
  primaryColor: string
  accentColor: string
  radius: 'none' | 'compact' | 'soft' | 'rounded'
  fontFamily: string
  portalWelcome: string
  domain: string
  domainStatus: 'verified' | 'pending'
}

export interface SchoolCurrencySetting {
  code: 'USD' | 'CDF' | 'EUR'
  name: string
  symbol: string
  enabled: boolean
  isBase: boolean
  rateToBase: number
  lastUpdated: string
  decimals: number
}

export interface ReceiptSettings {
  format: ReceiptFormat
  style: 'classic' | 'modern' | 'minimal'
  prefix: string
  numberPattern: string
  nextNumber: number
  header: string
  footer: string
  showLogo: boolean
  showQr: boolean
  qrPosition: ReceiptQrPosition
  showCashier: boolean
  showBalance: boolean
  duplicateCopies: number
  paperWidth: '80mm' | 'a5' | 'a4'
}

export interface FinancialAccountSetting {
  id: string
  name: string
  kind: FinancialAccountKind
  currency: 'USD' | 'CDF'
  reference: string
  enabled: boolean
  isDefault: boolean
}

export interface FinanceSettings {
  defaultAccountId: string
  allowMultiCurrency: boolean
  allowPartialPayments: boolean
  requirePaymentReference: boolean
  autoAllocateOldest: boolean
  cashRounding: 'none' | '50-cdf' | '100-cdf'
  dayCloseRequired: boolean
  acceptedMethods: Array<'cash' | 'bank' | 'mobile'>
}

export const initialSchoolIdentity: SchoolIdentitySettings = {
  name: 'Complexe Scolaire La Lumière',
  legalName: 'Complexe Scolaire La Lumière ASBL',
  code: 'CSL-LSHI',
  registrationNumber: 'MINEDU-NC/LSH/2024/0182',
  email: 'contact@lalumiere.cd',
  phone: '+243 997 410 022',
  secondaryPhone: '+243 812 440 185',
  address: '124, avenue des Écoles, quartier Golf',
  city: 'Lubumbashi',
  province: 'Haut-Katanga',
  country: 'République démocratique du Congo',
  website: 'https://lalumiere.cd',
  timezone: 'Africa/Lubumbashi',
  language: 'Français',
}

export const initialSchoolBranding: SchoolBrandingSettings = {
  primaryColor: '#465FFF',
  accentColor: '#F59E0B',
  radius: 'soft',
  fontFamily: 'Inter',
  portalWelcome: 'Bienvenue au Complexe Scolaire La Lumière',
  domain: 'app.lalumiere.cd',
  domainStatus: 'verified',
}

export const initialCurrencies: SchoolCurrencySetting[] = [
  {
    code: 'USD',
    name: 'Dollar américain',
    symbol: '$',
    enabled: true,
    isBase: true,
    rateToBase: 1,
    lastUpdated: 'Devise de base',
    decimals: 2,
  },
  {
    code: 'CDF',
    name: 'Franc congolais',
    symbol: 'FC',
    enabled: true,
    isBase: false,
    rateToBase: 2850,
    lastUpdated: '13 juillet 2026, 08:00',
    decimals: 0,
  },
  {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    enabled: false,
    isBase: false,
    rateToBase: 0.92,
    lastUpdated: 'Non configurée',
    decimals: 2,
  },
]

export const initialReceiptSettings: ReceiptSettings = {
  format: 'compact',
  style: 'modern',
  prefix: 'REC',
  numberPattern: '{PREFIX}-{YEAR}-{SCHOOL}-{DEVICE}-{SEQ}',
  nextNumber: 42,
  header: 'Merci pour votre confiance.',
  footer: 'Tout paiement doit faire l’objet d’un reçu officiel.',
  showLogo: true,
  showQr: true,
  qrPosition: 'right',
  showCashier: true,
  showBalance: true,
  duplicateCopies: 1,
  paperWidth: '80mm',
}

export const initialFinancialAccounts: FinancialAccountSetting[] = [
  {
    id: 'account-cash-usd',
    name: 'Caisse principale USD',
    kind: 'cash',
    currency: 'USD',
    reference: 'CAISSE-USD-01',
    enabled: true,
    isDefault: true,
  },
  {
    id: 'account-cash-cdf',
    name: 'Caisse principale CDF',
    kind: 'cash',
    currency: 'CDF',
    reference: 'CAISSE-CDF-01',
    enabled: true,
    isDefault: false,
  },
  {
    id: 'account-bank',
    name: 'Rawbank · École',
    kind: 'bank',
    currency: 'USD',
    reference: 'RAW-0142-88201',
    enabled: true,
    isDefault: false,
  },
  {
    id: 'account-mobile',
    name: 'M-Pesa · Administration',
    kind: 'mobile',
    currency: 'CDF',
    reference: '+243 997 410 022',
    enabled: true,
    isDefault: false,
  },
]

export const initialFinanceSettings: FinanceSettings = {
  defaultAccountId: 'account-cash-usd',
  allowMultiCurrency: true,
  allowPartialPayments: true,
  requirePaymentReference: false,
  autoAllocateOldest: true,
  cashRounding: '100-cdf',
  dayCloseRequired: true,
  acceptedMethods: ['cash', 'bank', 'mobile'],
}
