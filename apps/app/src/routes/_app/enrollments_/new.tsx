import { createFileRoute } from '@tanstack/react-router'

import { EnrollmentsPage } from '../enrollments'

export const Route = createFileRoute('/_app/enrollments_/new')({
  component: NewEnrollmentsPage,
})

function NewEnrollmentsPage() {
  return <EnrollmentsPage initialType="new" />
}
