import { createFileRoute } from '@tanstack/react-router'

import { CashbookPage } from '../cashbook'

export const Route = createFileRoute('/_app/$school/cashbook_/accounts')({
  component: CashbookAccountsPage,
})

function CashbookAccountsPage() {
  return <CashbookPage initialTab="accounts" />
}
