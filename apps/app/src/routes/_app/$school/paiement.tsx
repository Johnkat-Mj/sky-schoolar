import { createFileRoute } from '@tanstack/react-router'
import {
  PaymentsPage as FinancePaymentsPage,
  type PaymentView,
} from '~/pages/staff/finance/payments-page'

export const Route = createFileRoute('/_app/$school/paiement')({ component: PaymentsPage })

export function PaymentsPage({ initialTab = 'all' }: { initialTab?: PaymentView }) {
  return <FinancePaymentsPage initialView={initialTab} />
}
