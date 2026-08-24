import { useMutation, useQueryClient } from '@tanstack/react-query'

import { sessionKeys } from '~/entities/session/query-keys'
import { revokeOtherActiveSessions } from '~/shared/api/session'

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: revokeOtherActiveSessions,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionKeys.activeSessions() }),
  })
}
