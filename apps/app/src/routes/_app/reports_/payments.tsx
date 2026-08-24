import { createFileRoute } from '@tanstack/react-router'

import { ReportsPage } from '../reports'

export const Route = createFileRoute('/_app/reports_/payments')({
  component: PaymentsReportPage,
})

function PaymentsReportPage() {
  return <ReportsPage initialTab="payments" />
}
