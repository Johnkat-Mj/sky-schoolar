export interface CurrencyConfig {
  code: string
  name: string
  symbol: string
  reference: boolean
  currentRate: number
  active: boolean
  precision: number
  displayOrder: number
}

export const currencies: CurrencyConfig[] = [
  {
    code: 'USD',
    name: 'Dollar americain',
    symbol: '$',
    reference: true,
    currentRate: 1,
    active: true,
    precision: 2,
    displayOrder: 1,
  },
  {
    code: 'CDF',
    name: 'Franc congolais',
    symbol: 'FC',
    reference: false,
    currentRate: 2500,
    active: true,
    precision: 0,
    displayOrder: 2,
  },
  {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    reference: false,
    currentRate: 0.92,
    active: false,
    precision: 2,
    displayOrder: 3,
  },
]

export const activeCurrencies = currencies
  .filter(currency => currency.active)
  .sort((a, b) => a.displayOrder - b.displayOrder)

export const referenceCurrency = currencies.find(currency => currency.reference) ?? currencies[0]

export function getCurrency(code: string) {
  return currencies.find(currency => currency.code === code) ?? referenceCurrency
}

export function convertToReference(amount: number, currencyCode: string) {
  const currency = getCurrency(currencyCode)
  return currency.reference ? amount : amount / currency.currentRate
}

export function formatCurrencyAmount(amount: number, currencyCode = referenceCurrency.code) {
  const currency = getCurrency(currencyCode)
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: currency.precision,
    minimumFractionDigits: currency.precision,
  }).format(amount) + ` ${currency.symbol}`
}
