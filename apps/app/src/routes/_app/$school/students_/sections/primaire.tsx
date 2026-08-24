import { createFileRoute } from '@tanstack/react-router'

import { StudentsPage } from '../../students'

export const Route = createFileRoute('/_app/$school/students_/sections/primaire')({
  component: PrimaryStudentsPage,
})

function PrimaryStudentsPage() {
  return <StudentsPage sectionSlug="primaire" />
}
