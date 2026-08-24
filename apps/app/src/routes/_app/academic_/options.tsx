import { createFileRoute } from '@tanstack/react-router'

import { AcademicPage } from '../academic'

export const Route = createFileRoute('/_app/academic_/options')({
  component: AcademicOptionsPage,
})

function AcademicOptionsPage() {
  return <AcademicPage initialTab="options" />
}
