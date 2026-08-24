import type {
  AcademicClass,
  AcademicLevel,
  AcademicSection,
  ClassOption,
  SchoolYear,
} from './types'

export type ApiSchoolYear = SchoolYear
export type ApiAcademicSection = AcademicSection
export type ApiAcademicLevel = AcademicLevel
export type ApiClassOption = ClassOption
export type ApiAcademicClass = AcademicClass

export const mapSchoolYear = (value: ApiSchoolYear): SchoolYear => ({ ...value })
export const mapAcademicSection = (value: ApiAcademicSection): AcademicSection => ({ ...value })
export const mapAcademicLevel = (value: ApiAcademicLevel): AcademicLevel => ({ ...value })
export const mapClassOption = (value: ApiClassOption): ClassOption => ({ ...value })
export const mapAcademicClass = (value: ApiAcademicClass): AcademicClass => ({ ...value })
