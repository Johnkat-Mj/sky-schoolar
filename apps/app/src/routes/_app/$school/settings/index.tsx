import { createFileRoute } from '@tanstack/react-router'

import { SettingsSchoolPage } from '~/pages/staff/settings-school'

export const Route = createFileRoute('/_app/$school/settings/')({
  component: SettingsSchoolPage,
})
