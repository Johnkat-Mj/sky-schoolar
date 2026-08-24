export interface CashSessionFund {
  currency: string
  expectedAmountMinor: number
  physicalAmountMinor: number | null
  varianceMinor: number | null
}

export interface CashSession {
  id: string
  financialAccountId: string
  cashierUserId: string
  openedByUserId: string
  status: 'pending_confirmation' | 'open' | 'closed'
  confirmedAt: string | null
  closedAt: string | null
  note: string | null
  funds: CashSessionFund[]
  createdAt: string
  updatedAt: string
}
