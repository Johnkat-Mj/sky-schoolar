import { createFileRoute } from '@tanstack/react-router'
import { CashSessionsPage } from '~/pages/staff/finance/cash-sessions-page'

export const Route = createFileRoute('/_app/$school/cashbook_/sessions')({ component: CashSessionsPage })
