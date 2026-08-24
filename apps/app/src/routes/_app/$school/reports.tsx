import { createFileRoute } from '@tanstack/react-router'

import { OperationalReportsPage } from '~/pages/staff/reports/operational-reports-page'

export const Route = createFileRoute('/_app/$school/reports')({
  component: ReportsOverviewPage,
})

function ReportsOverviewPage() {
  return <OperationalReportsPage view="overview" />
}
