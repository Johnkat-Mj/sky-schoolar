import { createFileRoute } from '@tanstack/react-router'

import { AcademicPage } from '../academic'

export const Route = createFileRoute('/_app/$school/academic_/classes')({
  component: AcademicClassesPage,
})

function AcademicClassesPage() {
  return <AcademicPage initialTab="classes" />
}
