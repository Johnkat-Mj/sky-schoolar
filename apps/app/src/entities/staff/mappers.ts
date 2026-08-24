import type { StaffMember } from './types'

export type ApiStaffMember = StaffMember

export const mapStaffMember = (value: ApiStaffMember): StaffMember => ({
  ...value,
  assignments: value.assignments ?? [],
})
