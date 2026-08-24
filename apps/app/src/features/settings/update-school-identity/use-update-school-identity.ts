import { useMutation, useQueryClient } from '@tanstack/react-query'

import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import type { UpdateSchoolIdentityInput } from '~/entities/school-settings/types'
import { sessionKeys } from '~/entities/session/query-keys'
import { updateSchoolIdentity } from '~/shared/api/settings'

export function useUpdateSchoolIdentity(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateSchoolIdentityInput) => updateSchoolIdentity(schoolId, input),
    onSuccess: async value => {
      queryClient.setQueryData(schoolSettingsKeys.identity(schoolId), value)
      await queryClient.invalidateQueries({ queryKey: sessionKeys.context(schoolId) })
    },
  })
}
