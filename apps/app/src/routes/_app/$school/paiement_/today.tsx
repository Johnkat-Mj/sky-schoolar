import { createFileRoute } from '@tanstack/react-router'

import { PaymentsPage } from '../paiement'

export const Route = createFileRoute('/_app/$school/paiement_/today')({
  component: TodayPaymentsPage,
})

function TodayPaymentsPage() {
  return <PaymentsPage initialTab="today" />
}
