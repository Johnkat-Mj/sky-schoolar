import { useMutation, useQueryClient } from '@tanstack/react-query'

import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import type { UpdateFinanceSettingsInput } from '~/entities/school-settings/types'
import { updateFinanceSettings } from '~/shared/api/settings'

export function useUpdateFinanceSettings(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateFinanceSettingsInput) => updateFinanceSettings(schoolId, input),
    onSuccess: value => queryClient.setQueryData(schoolSettingsKeys.finance(schoolId), value),
  })
}
