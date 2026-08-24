import { createFileRoute } from '@tanstack/react-router'

import { SettingsCurrenciesPage } from '~/pages/staff/settings-currencies'

export const Route = createFileRoute('/_app/$school/settings/currencies')({
  component: SettingsCurrenciesPage,
})
