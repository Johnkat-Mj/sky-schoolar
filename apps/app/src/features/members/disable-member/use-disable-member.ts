import { useMutation, useQueryClient } from '@tanstack/react-query'

import { memberKeys } from '~/entities/member/query-keys'
import { disableMember } from '~/shared/api/rbac'

export function useDisableMember(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (membershipId: string) => disableMember(schoolId, membershipId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: memberKeys.bySchool(schoolId) }),
  })
}
