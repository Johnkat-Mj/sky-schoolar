import { createFileRoute } from '@tanstack/react-router'
import { SettingsUsersPage } from '~/pages/staff/settings-users'

export const Route = createFileRoute('/_app/$school/settings/users')({
  component: SettingsUsersPage,
})
