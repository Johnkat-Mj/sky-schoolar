import { createFileRoute } from '@tanstack/react-router'

import { PaymentsPage } from '../paiement'

export const Route = createFileRoute('/_app/$school/paiement_/unsynced')({
  component: UnsyncedPaymentsPage,
})

function UnsyncedPaymentsPage() {
  return <PaymentsPage initialTab="unsynced" />
}
