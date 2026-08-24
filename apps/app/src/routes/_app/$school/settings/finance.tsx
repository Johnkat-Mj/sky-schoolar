import { createFileRoute } from '@tanstack/react-router'

import { SettingsFinancePage } from '~/pages/staff/settings-finance'

export const Route = createFileRoute('/_app/$school/settings/finance')({
  component: SettingsFinancePage,
})
