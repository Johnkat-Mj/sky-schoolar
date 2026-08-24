import { useMutation, useQueryClient } from '@tanstack/react-query'

import { roleKeys } from '~/entities/role/query-keys'
import type { UpdateRoleInput } from '~/entities/role/types'
import { updateRole } from '~/shared/api/rbac'

export function useEditRole(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ roleId, input }: { roleId: string; input: UpdateRoleInput }) =>
      updateRole(schoolId, roleId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roleKeys.bySchool(schoolId) }),
  })
}
