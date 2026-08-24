import { completeOnboarding } from '~/shared/api/onboarding'
import { useOnboardingMutation } from '../use-onboarding-mutation'
export const useCompleteOnboarding = (schoolId: string) =>
  useOnboardingMutation(schoolId, completeOnboarding)
