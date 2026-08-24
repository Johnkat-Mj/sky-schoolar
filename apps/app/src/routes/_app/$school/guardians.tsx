import { createFileRoute } from '@tanstack/react-router'
import { StudentLifecyclePage } from '~/pages/staff/student-lifecycle'
export const Route = createFileRoute('/_app/$school/guardians')({
  component: () => <StudentLifecyclePage kind="guardians" />,
})
