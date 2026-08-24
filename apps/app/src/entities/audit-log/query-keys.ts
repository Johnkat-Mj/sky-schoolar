import type { AuditLogFilters } from './types'

export const auditLogKeys = {
  all: ['audit-logs'] as const,
  bySchool: (schoolId: string) => [...auditLogKeys.all, schoolId] as const,
  list: (schoolId: string, filters: AuditLogFilters = {}) =>
    [...auditLogKeys.bySchool(schoolId), 'list', filters] as const,
}
