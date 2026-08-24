import { createFileRoute } from '@tanstack/react-router'

import { AcademicPage } from '../academic'

export const Route = createFileRoute('/_app/$school/academic_/progression')({
  component: AcademicProgressionPage,
})

function AcademicProgressionPage() {
  return <AcademicPage initialTab="progression" />
}
