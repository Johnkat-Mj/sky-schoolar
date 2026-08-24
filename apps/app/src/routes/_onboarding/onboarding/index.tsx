import { createFileRoute } from '@tanstack/react-router'
import { CreateSchoolCard } from '~/pages/staff/onboarding/onboarding-page'

export const Route = createFileRoute('/_onboarding/onboarding/')({
  component: () => <CreateSchoolCard />,
})
