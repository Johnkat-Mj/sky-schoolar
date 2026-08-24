import { createFileRoute } from '@tanstack/react-router'

import { PaymentsPage } from '../paiement'

export const Route = createFileRoute('/_app/$school/paiement_/partial')({
  component: PartialPaymentsPage,
})

function PartialPaymentsPage() {
  return <PaymentsPage initialTab="partial" />
}
