import { test } from 'node:test'
import assert from 'node:assert/strict'
import { onboardingCompletion } from './mappers.ts'
import { onboardingKeys } from './query-keys.ts'

void test('onboarding query keys isolate schools', () => {
  assert.notDeepEqual(onboardingKeys.detail('school-a'), onboardingKeys.detail('school-b'))
})

void test('onboarding completion only counts blocking requirements', () => {
  const state = {
    requirements: {
      'school-profile': true,
      'school-year': true,
      'academic-structure': false,
      'operations': false,
      'branding': true,
    },
  }
  assert.equal(onboardingCompletion(state), 0.5)
})
