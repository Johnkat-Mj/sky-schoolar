export const onboardingKeys = {
  all: ['onboarding'] as const,
  detail: (schoolId: string) => [...onboardingKeys.all, schoolId] as const,
}
