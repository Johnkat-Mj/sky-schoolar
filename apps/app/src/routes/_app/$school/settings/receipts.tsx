import { createFileRoute } from '@tanstack/react-router'

import { SettingsReceiptsPage } from '~/pages/staff/settings-receipts'

export const Route = createFileRoute('/_app/$school/settings/receipts')({
  component: SettingsReceiptsPage,
})
