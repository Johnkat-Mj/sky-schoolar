import { createFileRoute } from '@tanstack/react-router'

import { DashboardPage } from '../dashboard'

export const Route = createFileRoute('/_app/dashboard_/alerts')({
  component: DashboardAlertsPage,
})

function DashboardAlertsPage() {
  return <DashboardPage view="alerts" />
}
