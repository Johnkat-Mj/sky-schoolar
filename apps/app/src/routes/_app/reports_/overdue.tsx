import { createFileRoute } from '@tanstack/react-router'

import { ReportsPage } from '../reports'

export const Route = createFileRoute('/_app/reports_/overdue')({
  component: OverdueReportPage,
})

function OverdueReportPage() {
  return <ReportsPage initialTab="overdue" />
}
