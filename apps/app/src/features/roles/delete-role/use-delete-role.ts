import { useMutation, useQueryClient } from '@tanstack/react-query'

import { roleKeys } from '~/entities/role/query-keys'
import { deleteRole } from '~/shared/api/rbac'

export function useDeleteRole(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (roleId: string) => deleteRole(schoolId, roleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roleKeys.bySchool(schoolId) }),
  })
}
