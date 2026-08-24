import { createFileRoute } from '@tanstack/react-router'
import {
  CashbookPage as FinanceCashbookPage,
  type CashbookView,
} from '~/pages/staff/finance/cashbook-page'

export const Route = createFileRoute('/_app/$school/cashbook')({ component: CashbookPage })

export function CashbookPage({ initialTab = 'movements' }: { initialTab?: CashbookView }) {
  return <FinanceCashbookPage initialView={initialTab} />
}
