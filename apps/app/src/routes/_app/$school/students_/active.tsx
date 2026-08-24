import { createFileRoute } from '@tanstack/react-router'

import { StudentsPage } from '../students'

export const Route = createFileRoute('/_app/$school/students_/active')({
  component: ActiveStudentsPage,
})

function ActiveStudentsPage() {
  return <StudentsPage studentView="active" />
}
