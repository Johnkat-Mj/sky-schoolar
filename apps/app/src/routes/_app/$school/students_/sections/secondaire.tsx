import { createFileRoute } from '@tanstack/react-router'

import { StudentsPage } from '../../students'

export const Route = createFileRoute('/_app/$school/students_/sections/secondaire')({
  component: SecondaryStudentsPage,
})

function SecondaryStudentsPage() {
  return <StudentsPage sectionSlug="secondaire" />
}
