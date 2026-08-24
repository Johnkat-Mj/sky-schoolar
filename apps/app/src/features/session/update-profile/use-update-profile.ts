import { useMutation, useQueryClient } from '@tanstack/react-query'

import { sessionKeys } from '~/entities/session/query-keys'
import { updateUserProfile } from '~/shared/api/session'

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateUserProfile,
    onSuccess: async user => {
      queryClient.setQueryData(sessionKeys.me(), user)
      await queryClient.invalidateQueries({ queryKey: sessionKeys.contexts() })
    },
  })
}
