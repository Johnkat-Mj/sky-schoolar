export interface StudentGuardian {
  id: string
  fullName: string
  phone: string | null
  relation: string
  isPrimary: boolean
}
export interface Student {
  id: string
  matricule: string
  firstName: string
  lastName: string
  gender: 'F' | 'M'
  birthDate: string
  birthPlace: string | null
  status: 'active' | 'inactive'
  guardians: StudentGuardian[]
}
export interface StudentInput {
  matricule: string
  firstName: string
  lastName: string
  gender: 'F' | 'M'
  birthDate: string
  birthPlace?: string | null
  status?: 'active' | 'inactive'
}
