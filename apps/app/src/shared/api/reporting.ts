import { mapOverdueLine } from '~/entities/fee/mappers'
import type { OverdueLine } from '~/entities/fee/types'
import { mapCollectionSummary, type ApiCollectionSummaryLine } from '~/entities/report/mappers'
import type { ReportDateRange } from '~/entities/report/types'
import { normalizeApiError } from './api-error'
import { tuyau } from './client'

const headers = (schoolId: string) => ({ 'x-school-id': schoolId })

async function request<T>(route: string, options: Record<string, unknown>): Promise<T> {
  try {
    return (await tuyau.request(route as never, options as never)) as T
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function fetchOverdueFees(schoolId: string) {
  const rows = await request<OverdueLine[]>('reports.overdue_fees', {
    headers: headers(schoolId),
  })
  return rows.map(mapOverdueLine)
}

export async function fetchCollectionsSummary(schoolId: string, range: ReportDateRange = {}) {
  const rows = await request<ApiCollectionSummaryLine[]>('reports.collections_summary', {
    headers: headers(schoolId),
    query: toApiRange(range),
  })
  return rows.map(mapCollectionSummary)
}

function toApiRange(range: ReportDateRange) {
  return {
    ...(range.since ? { since: `${range.since}T00:00:00.000Z` } : {}),
    ...(range.until ? { until: `${range.until}T23:59:59.999Z` } : {}),
  }
}
