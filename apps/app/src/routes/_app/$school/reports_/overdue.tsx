import { createFileRoute } from '@tanstack/react-router'

import { OperationalReportsPage } from '~/pages/staff/reports/operational-reports-page'

export const Route = createFileRoute('/_app/$school/reports_/overdue')({
  component: OverdueReportPage,
})

function OverdueReportPage() {
  return <OperationalReportsPage view="overdue" />
}
