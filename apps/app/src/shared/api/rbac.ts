import { mapMember, type ApiMember } from '~/entities/member/mappers'
import type { InviteMemberInput, UpdateMemberAccessInput } from '~/entities/member/types'
import { mapPermission, type ApiPermission } from '~/entities/permission/mappers'
import { mapRole, type ApiRole } from '~/entities/role/mappers'
import type { CreateRoleInput, UpdateRoleInput } from '~/entities/role/types'
import { normalizeApiError } from './api-error'
import { tuyau } from './client'

const schoolHeaders = (schoolId: string) => ({ 'x-school-id': schoolId })

async function request<T>(callback: () => Promise<unknown>): Promise<T> {
  try {
    return (await callback()) as T
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function fetchMembers(schoolId: string) {
  const members = await request<ApiMember[]>(() =>
    tuyau.request('users.index', { headers: schoolHeaders(schoolId) }),
  )
  return members.map(mapMember)
}

export async function inviteMember(schoolId: string, input: InviteMemberInput) {
  const member = await request<ApiMember>(() =>
    tuyau.request('users.invite', { body: input, headers: schoolHeaders(schoolId) }),
  )
  return mapMember(member)
}

export async function updateMemberAccess(
  schoolId: string,
  membershipId: string,
  input: UpdateMemberAccessInput,
) {
  const member = await request<ApiMember>(() =>
    tuyau.request('users.update', {
      params: { membershipId },
      body: input,
      headers: schoolHeaders(schoolId),
    }),
  )
  return mapMember(member)
}

export async function disableMember(schoolId: string, membershipId: string) {
  const member = await request<ApiMember>(() =>
    tuyau.request('users.destroy', {
      params: { membershipId },
      headers: schoolHeaders(schoolId),
    }),
  )
  return mapMember(member)
}

export async function fetchRoles(schoolId: string) {
  const roles = await request<ApiRole[]>(() =>
    tuyau.request('roles.index', { headers: schoolHeaders(schoolId) }),
  )
  return roles.map(mapRole)
}

export async function createRole(schoolId: string, input: CreateRoleInput) {
  const role = await request<ApiRole>(() =>
    tuyau.request('roles.store', { body: input, headers: schoolHeaders(schoolId) }),
  )
  return mapRole(role)
}

export async function updateRole(schoolId: string, roleId: string, input: UpdateRoleInput) {
  const role = await request<ApiRole>(() =>
    tuyau.request('roles.update', {
      params: { roleId },
      body: input,
      headers: schoolHeaders(schoolId),
    }),
  )
  return mapRole(role)
}

export async function deleteRole(schoolId: string, roleId: string) {
  await request(() =>
    tuyau.request('roles.destroy', { params: { roleId }, headers: schoolHeaders(schoolId) }),
  )
}

export async function fetchPermissions(schoolId: string) {
  const permissions = await request<ApiPermission[]>(() =>
    tuyau.request('roles.permissions', { headers: schoolHeaders(schoolId) }),
  )
  return permissions.map(mapPermission)
}
