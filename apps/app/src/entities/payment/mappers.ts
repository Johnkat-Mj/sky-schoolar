import type { Payment, Receipt } from './types'

export type ApiPayment = Omit<Payment, 'tenders' | 'allocations'> & {
  tenders?: Payment['tenders'] | null
  allocations?: Payment['allocations'] | null
}
export const mapPayment = (value: ApiPayment): Payment => ({
  ...value,
  tenders: value.tenders ?? [],
  allocations: value.allocations ?? [],
})
export const mapReceipt = (value: Receipt): Receipt => ({ ...value })
