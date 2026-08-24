import { createFileRoute } from '@tanstack/react-router'
import type { EnrollmentRequestType } from '~/entities/enrollment/types'
import { StudentLifecyclePage } from '~/pages/staff/student-lifecycle'
export const Route = createFileRoute('/_app/$school/enrollments')({ component: EnrollmentsRoot })
function EnrollmentsRoot() {
  return <EnrollmentsPage />
}
export function EnrollmentsPage({
  initialStatus,
  initialType,
}: {
  initialStatus?: string
  initialType?: EnrollmentRequestType
}) {
  return (
    <StudentLifecyclePage
      kind="enrollments"
      initialStatus={initialStatus}
      initialType={initialType}
    />
  )
}
