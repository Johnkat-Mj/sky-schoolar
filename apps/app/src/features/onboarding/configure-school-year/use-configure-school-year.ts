import { configureOnboardingSchoolYear } from '~/shared/api/onboarding'
import { useOnboardingMutation } from '../use-onboarding-mutation'
export const useConfigureSchoolYear = (schoolId: string) =>
  useOnboardingMutation(schoolId, configureOnboardingSchoolYear)
