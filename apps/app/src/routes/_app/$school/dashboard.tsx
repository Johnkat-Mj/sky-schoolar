import { createFileRoute } from '@tanstack/react-router'

import { OperationalDashboardPage } from '~/pages/staff/dashboard/operational-dashboard-page'

export const Route = createFileRoute('/_app/$school/dashboard')({
  component: OperationalDashboardPage,
})
