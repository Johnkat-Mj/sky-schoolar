import type { ReportDateRange } from './types'

export const reportKeys = {
  all: ['reports'] as const,
  bySchool: (schoolId: string) => [...reportKeys.all, schoolId] as const,
  collections: (schoolId: string, range: ReportDateRange = {}) =>
    [...reportKeys.bySchool(schoolId), 'collections', range] as const,
  overdue: (schoolId: string) => [...reportKeys.bySchool(schoolId), 'overdue'] as const,
}
