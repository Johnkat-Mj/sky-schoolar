import type { CashSession } from './types'

export type ApiCashSession = Omit<CashSession, 'funds'> & { funds?: CashSession['funds'] | null }
export const mapCashSession = (value: ApiCashSession): CashSession => ({
  ...value,
  funds: value.funds ?? [],
})
