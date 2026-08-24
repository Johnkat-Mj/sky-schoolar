import { createFileRoute } from '@tanstack/react-router'

import { EnrollmentsPage } from '../enrollments'

export const Route = createFileRoute('/_app/$school/enrollments_/validated')({
  component: ValidatedEnrollmentsPage,
})

function ValidatedEnrollmentsPage() {
  return <EnrollmentsPage initialStatus="validated" />
}
