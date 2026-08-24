import { createFileRoute } from '@tanstack/react-router'

import { ProfileSessionsPage } from '~/pages/staff/profile/profile-sessions-page'

export const Route = createFileRoute('/_app/$school/profile/sessions')({
  component: ProfileSessionsPage,
})
