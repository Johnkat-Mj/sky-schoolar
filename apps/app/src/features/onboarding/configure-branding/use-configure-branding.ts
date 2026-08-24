import { configureOnboardingBranding } from '~/shared/api/onboarding'
import { useOnboardingMutation } from '../use-onboarding-mutation'
export const useConfigureBranding = (schoolId: string) =>
  useOnboardingMutation(schoolId, configureOnboardingBranding)
