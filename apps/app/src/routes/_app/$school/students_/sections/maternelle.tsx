import { createFileRoute } from '@tanstack/react-router'

import { StudentsPage } from '../../students'

export const Route = createFileRoute('/_app/$school/students_/sections/maternelle')({
  component: KindergartenStudentsPage,
})

function KindergartenStudentsPage() {
  return <StudentsPage sectionSlug="maternelle" />
}
