import { normalizeApiError } from './api-error'
import { tuyau } from './client'
import { forwardedCookieHeader } from './server-headers'
import {
  mapActiveUserSession,
  mapSessionContext,
  mapSessionUser,
  type ApiSessionContext,
  type ApiUser,
} from '~/entities/session/mappers'
import type { UpdateUserProfilePayload } from '~/entities/session/types'
import { mapSchoolSummary } from '~/entities/school/mappers'

export async function loginWithCredentials(payload: { email: string; password: string }) {
  return mapSessionUser((await tuyau.request('auth.login', { body: payload })) as ApiUser)
}

export async function registerStaffAccount(payload: {
  fullName: string
  email: string
  password: string
  passwordConfirmation: string
}) {
  try {
    const user = await tuyau.request('auth.register', { body: payload })
    return mapSessionUser(user as ApiUser)
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function logout() {
  await tuyau.request('auth.logout', {})
}

export async function fetchMe() {
  const headers = await forwardedCookieHeader()
  return mapSessionUser((await tuyau.request('auth.get_me', { headers })) as ApiUser)
}

export async function updateUserProfile(payload: UpdateUserProfilePayload) {
  try {
    const user = await tuyau.request('auth.update_profile', { body: payload })
    return mapSessionUser(user)
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function setDefaultSchool(schoolId: string) {
  try {
    const user = await tuyau.request('auth.set_default_school', { body: { schoolId } })
    return mapSessionUser(user as ApiUser)
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function fetchSessionContext(schoolId: string | null) {
  const headers = schoolId ? { 'x-school-id': schoolId } : undefined
  const context = (await tuyau.request('auth.get_context', { headers })) as ApiSessionContext
  return mapSessionContext(context)
}

export async function fetchSchools() {
  const memberships = (await tuyau.request('schools.index', {})) as Array<{
    school: Parameters<typeof mapSchoolSummary>[0]['school']
  }>
  return memberships.map(mapSchoolSummary)
}

export async function fetchActiveSessions() {
  try {
    const sessions = await tuyau.request('profile_sessions.index', {})
    return sessions.map(mapActiveUserSession)
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function revokeActiveSession(sessionId: string) {
  try {
    await tuyau.request('profile_sessions.destroy', { params: { sessionId } })
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function revokeOtherActiveSessions() {
  try {
    await tuyau.request('profile_sessions.revoke_others', {})
  } catch (error) {
    throw await normalizeApiError(error)
  }
}
