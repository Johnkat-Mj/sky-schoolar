import { createFileRoute } from '@tanstack/react-router'
import { StudentLifecyclePage } from '~/pages/staff/student-lifecycle'
export const Route = createFileRoute('/_app/$school/students')({ component: StudentsRoot })
function StudentsRoot() {
  return <StudentsPage />
}
export function StudentsPage(_props: { studentView?: string; sectionSlug?: string }) {
  return <StudentLifecyclePage kind="students" />
}
