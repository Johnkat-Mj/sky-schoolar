import { createFileRoute } from '@tanstack/react-router'

import { DashboardPage } from '../dashboard'

export const Route = createFileRoute('/_app/dashboard_/activity')({
  component: DashboardActivityPage,
})

function DashboardActivityPage() {
  return <DashboardPage view="activity" />
}
