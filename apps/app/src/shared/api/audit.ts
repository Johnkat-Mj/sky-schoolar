import { mapAuditLog, type ApiAuditLog } from '~/entities/audit-log/mappers'
import type { AuditLogFilters } from '~/entities/audit-log/types'
import { normalizeApiError } from './api-error'
import { tuyau } from './client'

export async function fetchAuditLogs(schoolId: string, filters: AuditLogFilters = {}) {
  try {
    const rows = (await tuyau.request('audit_logs.index', {
      headers: { 'x-school-id': schoolId },
      query: filters,
    } as never)) as ApiAuditLog[]

    return rows.map(mapAuditLog)
  } catch (error) {
    throw await normalizeApiError(error)
  }
}
