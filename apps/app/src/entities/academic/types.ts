export type RecordStatus = 'active' | 'inactive'

export interface SchoolYear {
  id: string
  name: string
  startDate: string
  endDate: string
  status: 'draft' | 'active' | 'closed'
  financeLocked: boolean
  note: string | null
}

export interface AcademicSection {
  id: string
  name: string
  code: string
  description: string | null
  status: RecordStatus
}

export interface AcademicLevel {
  id: string
  sectionId: string
  name: string
  shortName: string | null
  displayOrder: number
  nextLevelId: string | null
  usesOptions: boolean
}

export interface ClassOption {
  id: string
  name: string
  code: string
  description: string | null
  status: RecordStatus
}

export interface AcademicClass {
  id: string
  schoolYearId: string
  sectionId: string
  levelId: string
  classOptionId: string | null
  name: string
  room: string | null
  capacity: number | null
  headTeacherName: string | null
  status: RecordStatus
}

export type AcademicResource = 'sections' | 'levels' | 'options' | 'classes'
