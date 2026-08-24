import { createFileRoute } from '@tanstack/react-router'
import { SettingsPermissionsPage } from '~/pages/staff/settings-permissions'

export const Route = createFileRoute('/_app/$school/settings/permissions')({
  component: SettingsPermissionsPage,
})
