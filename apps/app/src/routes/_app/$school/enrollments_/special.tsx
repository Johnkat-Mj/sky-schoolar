import { createFileRoute } from '@tanstack/react-router'

import { EnrollmentsPage } from '../enrollments'

export const Route = createFileRoute('/_app/$school/enrollments_/special')({
  component: SpecialEnrollmentsPage,
})

function SpecialEnrollmentsPage() {
  return <EnrollmentsPage initialType="special" />
}
