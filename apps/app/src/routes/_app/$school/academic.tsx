import { createFileRoute } from '@tanstack/react-router'
import type { AcademicResource } from '~/entities/academic/types'
import { AcademicStructurePage } from '~/pages/staff/academic-structure'

export const Route = createFileRoute('/_app/$school/academic')({ component: AcademicRootPage })
function AcademicRootPage() {
  return <AcademicPage initialTab="classes" />
}
export function AcademicPage({ initialTab }: { initialTab: AcademicResource | 'progression' }) {
  return <AcademicStructurePage initialResource={initialTab} />
}
