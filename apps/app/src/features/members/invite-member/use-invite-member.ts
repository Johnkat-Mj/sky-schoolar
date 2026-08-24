import { useMutation, useQueryClient } from '@tanstack/react-query'

import { memberKeys } from '~/entities/member/query-keys'
import type { InviteMemberInput } from '~/entities/member/types'
import { inviteMember } from '~/shared/api/rbac'

export function useInviteMember(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: InviteMemberInput) => inviteMember(schoolId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: memberKeys.bySchool(schoolId) }),
  })
}
