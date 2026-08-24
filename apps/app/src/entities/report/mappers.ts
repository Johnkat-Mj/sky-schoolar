import type { CollectionSummaryLine } from './types'

export interface ApiCollectionSummaryLine {
  feeTypeId: string
  feeTypeName: string
  currency: string
  collectedMinor: number | string
  allocationsCount?: number | string
}

export const mapCollectionSummary = (value: ApiCollectionSummaryLine): CollectionSummaryLine => ({
  feeTypeId: value.feeTypeId,
  feeTypeName: value.feeTypeName,
  currency: value.currency,
  collectedMinor: Number(value.collectedMinor),
  allocationsCount: Number(value.allocationsCount ?? 0),
})
