import { createFileRoute } from '@tanstack/react-router'

import { EnrollmentsPage } from '../enrollments'

export const Route = createFileRoute('/_app/$school/enrollments_/reenrollment')({
  component: ReenrollmentsPage,
})

function ReenrollmentsPage() {
  return <EnrollmentsPage initialType="reenrollment" />
}
