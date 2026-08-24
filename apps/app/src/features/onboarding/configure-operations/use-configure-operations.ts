import { configureOnboardingOperations } from '~/shared/api/onboarding'
import { useOnboardingMutation } from '../use-onboarding-mutation'
export const useConfigureOperations = (schoolId: string) =>
  useOnboardingMutation(schoolId, configureOnboardingOperations)
