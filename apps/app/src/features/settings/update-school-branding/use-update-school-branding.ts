import { useMutation, useQueryClient } from '@tanstack/react-query'

import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import type { UpdateSchoolBrandingInput } from '~/entities/school-settings/types'
import { sessionKeys } from '~/entities/session/query-keys'
import { updateSchoolBranding } from '~/shared/api/settings'

export function useUpdateSchoolBranding(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateSchoolBrandingInput) => updateSchoolBranding(schoolId, input),
    onSuccess: async value => {
      queryClient.setQueryData(schoolSettingsKeys.branding(schoolId), value)
      await queryClient.invalidateQueries({ queryKey: sessionKeys.context(schoolId) })
    },
  })
}
