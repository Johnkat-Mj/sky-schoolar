import { createFileRoute } from '@tanstack/react-router'

import { AcademicPage } from '../academic'

export const Route = createFileRoute('/_app/$school/academic_/levels')({
  component: AcademicLevelsPage,
})

function AcademicLevelsPage() {
  return <AcademicPage initialTab="levels" />
}
