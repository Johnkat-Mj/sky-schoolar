import { createFileRoute } from '@tanstack/react-router'

import { ReportsPage } from '../reports'

export const Route = createFileRoute('/_app/reports_/classes')({
  component: ClassesReportPage,
})

function ClassesReportPage() {
  return <ReportsPage initialTab="classes" />
}
