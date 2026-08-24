import { createFileRoute } from '@tanstack/react-router'

import { StudentsPage } from '../students'

export const Route = createFileRoute('/_app/students_/active')({
  component: ActiveStudentsPage,
})

function ActiveStudentsPage() {
  return <StudentsPage studentView="active" />
}
