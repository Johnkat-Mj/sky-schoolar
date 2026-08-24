import { useMutation, useQueryClient } from '@tanstack/react-query'

import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import type { UpdateReceiptSettingsInput } from '~/entities/school-settings/types'
import { updateReceiptSettings } from '~/shared/api/settings'

export function useUpdateReceiptSettings(schoolId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateReceiptSettingsInput) => updateReceiptSettings(schoolId, input),
    onSuccess: value => queryClient.setQueryData(schoolSettingsKeys.receipts(schoolId), value),
  })
}
