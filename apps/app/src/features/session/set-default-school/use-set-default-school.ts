import { useMutation, useQueryClient } from '@tanstack/react-query'

import { sessionKeys } from '~/entities/session/query-keys'
import { setDefaultSchool } from '~/shared/api/session'

export function useSetDefaultSchool() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: setDefaultSchool,
    onSuccess: user => {
      queryClient.setQueryData(sessionKeys.me(), user)
    },
  })
}
