export interface ReportDateRange {
  since?: string
  until?: string
}

export interface CollectionSummaryLine {
  feeTypeId: string
  feeTypeName: string
  currency: string
  collectedMinor: number
  allocationsCount: number
}
