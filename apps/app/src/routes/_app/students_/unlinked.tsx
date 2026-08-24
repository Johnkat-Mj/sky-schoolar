import { createFileRoute } from '@tanstack/react-router'

import { StudentsPage } from '../students'

export const Route = createFileRoute('/_app/students_/unlinked')({
  component: UnlinkedStudentsPage,
})

function UnlinkedStudentsPage() {
  return <StudentsPage studentView="unlinked" />
}
