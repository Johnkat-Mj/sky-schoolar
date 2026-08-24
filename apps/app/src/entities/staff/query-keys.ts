import type { StaffFilters } from './types'

export const staffKeys = {
  all: ['staff'] as const,
  bySchool: (schoolId: string) => [...staffKeys.all, schoolId] as const,
  list: (schoolId: string, filters: StaffFilters = {}) =>
    [...staffKeys.bySchool(schoolId), 'list', filters] as const,
}
