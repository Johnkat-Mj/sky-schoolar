import type { SchoolCurrencySetting } from './types'

export interface ApiCurrency {
  id: string
  code: string
  name: string
  symbol: string
  enabled: boolean
  isBase: boolean
  rateToBase: number
  decimals: number
  updatedAt: string
}

export function mapCurrency(value: ApiCurrency): SchoolCurrencySetting {
  return { ...value, lastUpdated: value.updatedAt }
}
