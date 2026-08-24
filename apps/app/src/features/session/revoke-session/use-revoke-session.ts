import { useMutation, useQueryClient } from '@tanstack/react-query'

import { sessionKeys } from '~/entities/session/query-keys'
import { revokeActiveSession } from '~/shared/api/session'

export function useRevokeSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: revokeActiveSession,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionKeys.activeSessions() }),
  })
}
