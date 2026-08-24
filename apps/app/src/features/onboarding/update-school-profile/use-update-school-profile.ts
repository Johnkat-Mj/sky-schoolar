import { updateOnboardingSchoolProfile } from '~/shared/api/onboarding'
import { useOnboardingMutation } from '../use-onboarding-mutation'
export const useUpdateSchoolProfile = (schoolId: string) =>
  useOnboardingMutation(schoolId, updateOnboardingSchoolProfile)
