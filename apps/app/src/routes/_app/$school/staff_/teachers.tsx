import { createFileRoute } from '@tanstack/react-router'

import { StaffPage } from '../staff'

export const Route = createFileRoute('/_app/$school/staff_/teachers')({
  component: StaffTeachersPage,
})

function StaffTeachersPage() {
  return <StaffPage initialKind="teacher" />
}
