import { useMutation, useQueryClient } from '@tanstack/react-query'
import { onboardingKeys } from '~/entities/onboarding/query-keys'
import type { OnboardingState } from '~/entities/onboarding/types'

export function useOnboardingMutation(
  schoolId: string,
  mutationFn: (schoolId: string, input: Record<string, unknown>) => Promise<OnboardingState>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: Record<string, unknown>) => mutationFn(schoolId, input),
    onSuccess: value => queryClient.setQueryData(onboardingKeys.detail(schoolId), value),
  })
}
