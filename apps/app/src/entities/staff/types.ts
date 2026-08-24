export type StaffKind = 'teacher' | 'administrative' | 'finance' | 'support'
export type StaffStatus = 'active' | 'on_leave' | 'inactive'

export interface StaffAssignment {
  id: string
  label: string
  scope: string
  startDate: string
}

export interface StaffMember {
  id: string
  userId: string | null
  fullName: string
  kind: StaffKind
  functionTitle: string
  phone: string | null
  email: string | null
  status: StaffStatus
  hireDate: string
  assignments: StaffAssignment[]
}

export interface StaffFilters {
  kind?: StaffKind
  status?: StaffStatus
  search?: string
}
