import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { fetchMe } from '~/shared/api/session'
import { normalizeApiError } from '~/shared/api/api-error'

export const Route = createFileRoute('/_app')({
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
  component: () => <Outlet />,
})
