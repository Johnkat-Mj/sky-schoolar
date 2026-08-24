import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { CreateSchoolInput } from '~/entities/onboarding/types'
import { schoolKeys } from '~/entities/school/query-keys'
import { createOnboardingSchool } from '~/shared/api/onboarding'

export function useCreateSchool() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateSchoolInput) => createOnboardingSchool(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: schoolKeys.all }),
  })
}
