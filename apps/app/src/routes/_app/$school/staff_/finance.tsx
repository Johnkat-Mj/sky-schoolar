import { createFileRoute } from '@tanstack/react-router'

import { StaffPage } from '../staff'

export const Route = createFileRoute('/_app/$school/staff_/finance')({
  component: StaffFinancePage,
})

function StaffFinancePage() {
  return <StaffPage initialKind="finance" />
}
