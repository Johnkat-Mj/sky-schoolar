import { mapOnboardingState, type ApiOnboardingState } from '~/entities/onboarding/mappers'
import type { CreateSchoolInput, OnboardingState } from '~/entities/onboarding/types'
import { normalizeApiError } from './api-error'
import { tuyau } from './client'

async function request<T>(callback: () => Promise<unknown>): Promise<T> {
  try {
    return (await callback()) as T
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function createOnboardingSchool(body: CreateSchoolInput) {
  return request<{ school: { id: string; slug: string } }>(() =>
    tuyau.request('schools.store', { body }),
  )
}

export async function fetchOnboarding(schoolId: string) {
  const value = await request<ApiOnboardingState>(() =>
    tuyau.request('onboarding.show', { params: { schoolId } }),
  )
  return mapOnboardingState(value)
}

type StepRequest = (schoolId: string, body: Record<string, unknown>) => Promise<OnboardingState>

function stepRequest(route: string): StepRequest {
  return async (schoolId, body) => {
    const value = await request<ApiOnboardingState>(() =>
      tuyau.request(route as never, { params: { schoolId }, body } as never),
    )
    return mapOnboardingState(value)
  }
}

export const updateOnboardingSchoolProfile = stepRequest('onboarding.school_profile')
export const configureOnboardingBranding = stepRequest('onboarding.branding')
export const configureOnboardingSchoolYear = stepRequest('onboarding.school_year')
export const configureOnboardingAcademicStructure = stepRequest('onboarding.academic_structure')
export const configureOnboardingOperations = stepRequest('onboarding.operations')
export const inviteOnboardingTeam = stepRequest('onboarding.invitations')
export const completeOnboarding = stepRequest('onboarding.complete')
