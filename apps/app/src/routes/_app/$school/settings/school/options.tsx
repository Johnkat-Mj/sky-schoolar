import { createFileRoute } from '@tanstack/react-router'
import { AcademicStructurePage } from '~/pages/staff/academic-structure'
export const Route = createFileRoute('/_app/$school/settings/school/options')({
  component: () => <AcademicStructurePage initialResource="options" />,
})
