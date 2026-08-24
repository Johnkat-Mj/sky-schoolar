import { createFileRoute } from '@tanstack/react-router'
import { CashSessionDetailPage } from '~/pages/staff/finance/cash-sessions-page'

export const Route = createFileRoute('/_app/$school/cashbook_/sessions_/$id')({ component: Page })

function Page() {
  const { id } = Route.useParams()
  return <CashSessionDetailPage sessionId={id} />
}
