import { createFileRoute } from '@tanstack/react-router'
import type { StaffKind } from '~/entities/staff/types'
import { StaffDirectoryPage } from '~/pages/staff/staff-directory'

export const Route = createFileRoute('/_app/$school/staff')({ component: StaffRootPage })
function StaffRootPage() {
  return <StaffPage />
}
export function StaffPage({ initialKind }: { initialKind?: StaffKind }) {
  return <StaffDirectoryPage initialKind={initialKind} />
}
