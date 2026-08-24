import { createFileRoute } from '@tanstack/react-router'

import { SettingsBrandingPage } from '~/pages/staff/settings-branding'

export const Route = createFileRoute('/_app/$school/settings/branding')({
  component: SettingsBrandingPage,
})
