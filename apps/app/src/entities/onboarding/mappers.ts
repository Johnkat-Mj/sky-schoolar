import type { OnboardingState } from './types'

export type ApiOnboardingState = OnboardingState

export function mapOnboardingState(value: ApiOnboardingState): OnboardingState {
  return {
    ...value,
    completedSteps: [...value.completedSteps],
    requirements: { ...value.requirements },
    roles: value.roles.map(role => ({ ...role })),
  }
}

export function onboardingCompletion(state: Pick<OnboardingState, 'requirements'>) {
  const required = ['school-profile', 'school-year', 'academic-structure', 'operations']
  return required.filter(step => state.requirements[step]).length / required.length
}
