import { createFileRoute } from '@tanstack/react-router'

import { LegacyDashboardPage } from '~/pages/staff/dashboard/legacy-dashboard-page'

export const Route = createFileRoute('/_app/$school/dashboard_/alerts')({
  component: DashboardAlertsPage,
})

function DashboardAlertsPage() {
  return <LegacyDashboardPage view="alerts" />
}
