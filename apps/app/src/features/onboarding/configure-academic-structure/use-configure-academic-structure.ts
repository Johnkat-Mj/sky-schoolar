import { configureOnboardingAcademicStructure } from '~/shared/api/onboarding'
import { useOnboardingMutation } from '../use-onboarding-mutation'
export const useConfigureAcademicStructure = (schoolId: string) =>
  useOnboardingMutation(schoolId, configureOnboardingAcademicStructure)
