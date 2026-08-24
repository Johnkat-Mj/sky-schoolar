import { createFileRoute } from '@tanstack/react-router'

import { EnrollmentsPage } from '../enrollments'

export const Route = createFileRoute('/_app/$school/enrollments_/pending')({
  component: PendingEnrollmentsPage,
})

function PendingEnrollmentsPage() {
  return <EnrollmentsPage initialStatus="pending" />
}
