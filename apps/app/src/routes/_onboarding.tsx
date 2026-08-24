import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { AuthShell } from '~/components/auth/AuthShell'
import { fetchMe } from '~/shared/api/session'
import { normalizeApiError } from '~/shared/api/api-error'

/**
 * Pathless root for creating and configuring a school: /onboarding and
 * /{school}/onboarding/*. Deliberately separate from `_app` — onboarding
 * must never render inside the dashboard shell (sidebar/header/command
 * palette), since most of that chrome refers to a school that isn't
 * configured yet. It shares the same visual family as /login and /register
 * via `AuthShell` instead.
 */
export const Route = createFileRoute('/_onboarding')({
  beforeLoad: async () => {
    try {
      await fetchMe()
      return {}
    } catch (error) {
      const apiError = await normalizeApiError(error)
      if (apiError.status === 401 || apiError.status === 403) {
        throw redirect({ to: '/login' })
      }
      throw error
    }
  },
  component: () => (
    <AuthShell contentClassName="w-full">
      <Outlet />
    </AuthShell>
  ),
})
