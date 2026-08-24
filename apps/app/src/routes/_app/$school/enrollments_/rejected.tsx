import { createFileRoute } from '@tanstack/react-router'

import { EnrollmentsPage } from '../enrollments'

export const Route = createFileRoute('/_app/$school/enrollments_/rejected')({
  component: RejectedEnrollmentsPage,
})

function RejectedEnrollmentsPage() {
  return <EnrollmentsPage initialStatus="rejected" />
}
