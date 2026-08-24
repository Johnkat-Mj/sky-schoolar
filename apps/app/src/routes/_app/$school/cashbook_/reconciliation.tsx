import { createFileRoute } from '@tanstack/react-router'

import { CashbookPage } from '../cashbook'

export const Route = createFileRoute('/_app/$school/cashbook_/reconciliation')({
  component: CashbookReconciliationPage,
})

function CashbookReconciliationPage() {
  return <CashbookPage initialTab="reconciliation" />
}
