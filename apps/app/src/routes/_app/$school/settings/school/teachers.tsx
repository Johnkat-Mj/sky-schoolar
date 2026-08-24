import { createFileRoute } from '@tanstack/react-router'
import { StaffDirectoryPage } from '~/pages/staff/staff-directory'
export const Route = createFileRoute('/_app/$school/settings/school/teachers')({
  component: () => <StaffDirectoryPage initialKind="teacher" />,
})
