import { createFileRoute } from '@tanstack/react-router'
import { StaffDirectoryPage } from '~/pages/staff/staff-directory'

export const Route = createFileRoute('/_app/$school/staff_/$id')({ component: StaffDetailRoute })
function StaffDetailRoute() {
  const { id } = Route.useParams()
  return <StaffDirectoryPage staffId={id} />
}
