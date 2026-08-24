import { createFileRoute } from '@tanstack/react-router'
import { PublicEnrollmentTracking } from '~/pages/public/public-enrollment'

export const Route = createFileRoute('/_site/$school/enrollment/step-info')({
  component: PublicEnrollmentTracking,
})
