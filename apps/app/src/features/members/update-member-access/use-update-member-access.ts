import { useMutation, useQueryClient } from '@tanstack/react-query'

import { memberKeys } from '~/entities/member/query-keys'
import type { UpdateMemberAccessInput } from '~/entities/member/types'
import { updateMemberAccess } from '~/shared/api/rbac'

export function useUpdateMemberAccess(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      membershipId,
      input,
    }: {
      membershipId: string
      input: UpdateMemberAccessInput
    }) => updateMemberAccess(schoolId, membershipId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: memberKeys.bySchool(schoolId) }),
  })
}
