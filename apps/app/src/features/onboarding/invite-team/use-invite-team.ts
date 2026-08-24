import { inviteOnboardingTeam } from '~/shared/api/onboarding'
import { useOnboardingMutation } from '../use-onboarding-mutation'
export const useInviteTeam = (schoolId: string) =>
  useOnboardingMutation(schoolId, inviteOnboardingTeam)
