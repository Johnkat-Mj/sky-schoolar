import { createFileRoute } from '@tanstack/react-router'

import { AcademicPage } from '../academic'

export const Route = createFileRoute('/_app/$school/academic_/sections')({
  component: AcademicSectionsPage,
})

function AcademicSectionsPage() {
  return <AcademicPage initialTab="sections" />
}
