export interface FeeAssignment {
  id: string
  feeTypeId: string
  scope: 'school' | 'class'
  classId: string | null
  amountMinor: number
  dueLabel: string | null
  startDate: string
  endDate: string | null
}

export interface FeeScheduleEntry {
  id: string
  feeTypeId: string
  label: string
  dueDate: string
  amountMinor: number
}

export interface FeeDiscount {
  id: string
  feeTypeId: string
  name: string
  kind: 'percentage' | 'fixed'
  value: number
  active: boolean
}

export interface FeeType {
  id: string
  code: string
  name: string
  description: string | null
  category: string
  frequency: string
  defaultAmountMinor: number
  currency: string
  active: boolean
  mandatory: boolean
  assignments: FeeAssignment[]
  schedule: FeeScheduleEntry[]
  discounts: FeeDiscount[]
  createdAt: string
  updatedAt: string
}

export interface LedgerLine {
  feeTypeId: string
  feeTypeName: string
  scheduleEntryId: string
  label: string
  dueDate: string
  currency: string
  dueAmountMinor: number
  discountAmountMinor: number
  netDueAmountMinor: number
  paidAmountMinor: number
  remainingMinor: number
  status: 'waived' | 'due' | 'payable' | 'paid' | 'partial'
}

export interface OverdueLine extends LedgerLine {
  studentId: string
  studentMatricule: string
  studentFullName: string
}
