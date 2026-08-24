import { createFileRoute } from '@tanstack/react-router'

import { LegacyReportsPage } from '~/pages/staff/reports/legacy-reports-page'

export const Route = createFileRoute('/_app/$school/reports_/classes')({
  component: ClassesReportPage,
})

function ClassesReportPage() {
  return <LegacyReportsPage initialTab="classes" />
}
