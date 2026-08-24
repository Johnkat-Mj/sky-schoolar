import { createFileRoute } from '@tanstack/react-router'
import { SettingsRolesPage } from '~/pages/staff/settings-roles'

export const Route = createFileRoute('/_app/$school/settings/roles')({
  component: SettingsRolesPage,
})
