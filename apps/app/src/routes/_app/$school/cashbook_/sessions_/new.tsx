import { createFileRoute } from '@tanstack/react-router'
import { NewCashSessionPage } from '~/pages/staff/finance/cash-sessions-page'

export const Route = createFileRoute('/_app/$school/cashbook_/sessions_/new')({
  component: NewCashSessionPage,
})
