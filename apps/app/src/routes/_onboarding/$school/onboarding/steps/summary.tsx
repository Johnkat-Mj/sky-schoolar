import { createFileRoute } from '@tanstack/react-router'
import { OnboardingPage } from '~/pages/staff/onboarding/onboarding-page'

export const Route = createFileRoute('/_onboarding/$school/onboarding/steps/summary')({
  component: () => <OnboardingPage view="summary" />,
})
