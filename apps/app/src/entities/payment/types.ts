export interface PaymentTender {
  id: string
  currency: string
  receivedAmountMinor: number
  exchangeRateToBase: number
  convertedAmountMinor: number
}

export interface PaymentAllocation {
  id: string
  feeScheduleEntryId: string
  amountMinor: number
}

export interface Payment {
  id: string
  cashSessionId: string
  studentId: string
  receiptNumber: string
  status: 'completed' | 'voided'
  voidReason: string | null
  totalTenderedMinor: number
  totalAllocatedMinor: number
  changeMinor: number
  tenders: PaymentTender[]
  allocations: PaymentAllocation[]
  createdAt: string
  updatedAt: string
}

export interface Receipt {
  paymentId: string
  receiptNumber: string
  status: Payment['status']
  issuedAt: string
  school: {
    name: string
    legalName: string | null
    address: string | null
    phone: string | null
    baseCurrency: string
  }
  student: { id: string; matricule: string; fullName: string }
  totals: { tenderedMinor: number; allocatedMinor: number; changeMinor: number }
  tenders: Array<Omit<PaymentTender, 'id'>>
  allocations: Array<Omit<PaymentAllocation, 'id'>>
  presentation: {
    format: string
    style: string
    header: string | null
    footer: string | null
    showLogo: boolean
    showQr: boolean
    qrPosition: string
    showCashier: boolean
    showBalance: boolean
    duplicateCopies: number
    paperWidth: string
  }
}
