import { createFileRoute } from '@tanstack/react-router'

import { PaymentsPage } from '../paiement'

export const Route = createFileRoute('/_app/$school/paiement_/canceled')({
  component: CanceledPaymentsPage,
})

function CanceledPaymentsPage() {
  return <PaymentsPage initialTab="cancelled" />
}
