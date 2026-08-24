export type EnrollmentStatus = 'draft' | 'pending' | 'validated' | 'rejected' | 'active'
export type EnrollmentRequestType = 'new' | 'reenrollment' | 'special'
export interface Enrollment {
  id: string
  schoolYearId: string
  studentId: string
  classId: string
  guardianId: string | null
  requestType: EnrollmentRequestType
  status: EnrollmentStatus
  note: string | null
  publicReference: string | null
  submittedFromPublic: boolean
  student?: { id: string; matricule: string; firstName: string; lastName: string }
  class?: { id: string; name: string }
  guardian?: { id: string; fullName: string; phone: string | null }
  createdAt: string
  updatedAt: string
}
export interface PageMeta {
  currentPage: number
  lastPage: number
  total: number
  perPage: number
}
export interface Paginated<T> {
  data: T[]
  meta: PageMeta
}
