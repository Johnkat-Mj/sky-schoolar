export interface SchoolCurrencySetting {
  id: string
  code: string
  name: string
  symbol: string
  enabled: boolean
  isBase: boolean
  rateToBase: number
  decimals: number
  lastUpdated: string
}

export interface CreateCurrencyInput {
  code: string
  name: string
  symbol: string
  enabled?: boolean
  rateToBase: number
  decimals?: number
}

export type UpdateCurrencyInput = Partial<Omit<CreateCurrencyInput, 'code'>>
