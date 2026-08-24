import { createFileRoute } from '@tanstack/react-router'

import { EnrollmentsPage } from '../enrollments'

export const Route = createFileRoute('/_app/$school/enrollments_/incomplete')({
  component: IncompleteEnrollmentsPage,
})

function IncompleteEnrollmentsPage() {
  return <EnrollmentsPage initialStatus="incomplete" />
}
