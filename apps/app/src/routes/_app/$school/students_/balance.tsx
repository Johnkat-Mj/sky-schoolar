import { createFileRoute } from '@tanstack/react-router'

import { StudentsPage } from '../students'

export const Route = createFileRoute('/_app/$school/students_/balance')({
  component: StudentsWithBalancePage,
})

function StudentsWithBalancePage() {
  return <StudentsPage studentView="balance" />
}
