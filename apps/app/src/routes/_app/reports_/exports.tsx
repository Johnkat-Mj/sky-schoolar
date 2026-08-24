import { createFileRoute } from '@tanstack/react-router'

import { ReportsPage } from '../reports'

export const Route = createFileRoute('/_app/reports_/exports')({
  component: ReportsExportPage,
})

function ReportsExportPage() {
  return <ReportsPage initialTab="exports" />
}
