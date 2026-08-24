import { mapStaffMember, type ApiStaffMember } from '~/entities/staff/mappers'
import type { StaffFilters } from '~/entities/staff/types'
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

export async function fetchStaff(schoolId: string, filters: StaffFilters = {}) {
  const rows = await request<ApiStaffMember[]>('staff_members.index', {
    headers: headers(schoolId),
    query: filters,
  })
  return rows.map(mapStaffMember)
}

export async function saveStaffMember(
  schoolId: string,
  id: string | null,
  body: Record<string, unknown>,
) {
  const row = await request<ApiStaffMember>(id ? 'staff_members.update' : 'staff_members.store', {
    headers: headers(schoolId),
    params: id ? { staffMemberId: id } : undefined,
    body,
  })
  return mapStaffMember(row)
}

export async function deleteStaffMember(schoolId: string, id: string) {
  return request('staff_members.destroy', {
    headers: headers(schoolId),
    params: { staffMemberId: id },
  })
}

export async function createStaffAssignment(
  schoolId: string,
  staffMemberId: string,
  body: Record<string, unknown>,
) {
  return request('staff_assignments.store', {
    headers: headers(schoolId),
    params: { staffMemberId },
    body,
  })
}

export async function deleteStaffAssignment(
  schoolId: string,
  staffMemberId: string,
  assignmentId: string,
) {
  return request('staff_assignments.destroy', {
    headers: headers(schoolId),
    params: { staffMemberId, assignmentId },
  })
}
