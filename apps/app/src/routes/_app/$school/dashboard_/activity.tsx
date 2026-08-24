import { createFileRoute } from '@tanstack/react-router'

import { LegacyDashboardPage } from '~/pages/staff/dashboard/legacy-dashboard-page'

export const Route = createFileRoute('/_app/$school/dashboard_/activity')({
  component: DashboardActivityPage,
})

function DashboardActivityPage() {
  return <LegacyDashboardPage view="activity" />
}
