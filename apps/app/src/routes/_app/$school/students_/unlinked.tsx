import { createFileRoute } from '@tanstack/react-router'

import { StudentsPage } from '../students'

export const Route = createFileRoute('/_app/$school/students_/unlinked')({
  component: UnlinkedStudentsPage,
})

function UnlinkedStudentsPage() {
  return <StudentsPage studentView="unlinked" />
}
