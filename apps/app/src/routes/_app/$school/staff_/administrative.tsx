import { createFileRoute } from '@tanstack/react-router'

import { StaffPage } from '../staff'

export const Route = createFileRoute('/_app/$school/staff_/administrative')({
  component: StaffAdministrativePage,
})

function StaffAdministrativePage() {
  return <StaffPage initialKind="administrative" />
}
