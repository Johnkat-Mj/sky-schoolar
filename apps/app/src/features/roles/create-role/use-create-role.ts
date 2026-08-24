import { useMutation, useQueryClient } from '@tanstack/react-query'

import { roleKeys } from '~/entities/role/query-keys'
import type { CreateRoleInput } from '~/entities/role/types'
import { createRole } from '~/shared/api/rbac'

export function useCreateRole(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateRoleInput) => createRole(schoolId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roleKeys.bySchool(schoolId) }),
  })
}
