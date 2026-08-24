import type { FeeType, LedgerLine, OverdueLine } from './types'

export type ApiFeeType = Omit<FeeType, 'assignments' | 'schedule' | 'discounts'> & {
  assignments?: FeeType['assignments'] | null
  schedule?: FeeType['schedule'] | null
  discounts?: FeeType['discounts'] | null
}

export const mapFeeType = (value: ApiFeeType): FeeType => ({
  ...value,
  assignments: value.assignments ?? [],
  schedule: value.schedule ?? [],
  discounts: value.discounts ?? [],
})

export const mapLedgerLine = (value: LedgerLine): LedgerLine => ({ ...value })
export const mapOverdueLine = (value: OverdueLine): OverdueLine => ({ ...value })

export function formatMinorAmount(amountMinor: number, currency: string, locale = 'fr-CD') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amountMinor / 100)
}
