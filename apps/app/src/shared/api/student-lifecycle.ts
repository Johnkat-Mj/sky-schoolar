import type { Paginated, Enrollment } from '~/entities/enrollment/types'
import type { Guardian } from '~/entities/guardian/types'
import type { Student, StudentInput } from '~/entities/student/types'
import { normalizeApiError } from './api-error'
import { tuyau } from './client'

const headers = (schoolId: string) => ({ 'x-school-id': schoolId })
async function request<T>(route: string, options: Record<string, unknown> = {}): Promise<T> {
  try {
    return (await tuyau.request(route as never, options as never)) as T
  } catch (error) {
    throw await normalizeApiError(error)
  }
}
export const fetchStudents = (schoolId: string, query: Record<string, string>) =>
  request<Paginated<Student>>('students.index', { headers: headers(schoolId), query })
export const fetchStudent = (schoolId: string, id: string) =>
  request<Student>('students.show', { headers: headers(schoolId), params: { studentId: id } })
export const saveStudent = (schoolId: string, id: string | null, body: StudentInput) =>
  request<Student>(id ? 'students.update' : 'students.store', {
    headers: headers(schoolId),
    params: id ? { studentId: id } : undefined,
    body,
  })
export const linkStudentGuardian = (
  schoolId: string,
  studentId: string,
  body: Record<string, unknown>,
) =>
  request<Student>('students.link_guardian', {
    headers: headers(schoolId),
    params: { studentId },
    body,
  })
export const fetchGuardians = (schoolId: string, query: Record<string, string>) =>
  request<Paginated<Guardian>>('guardians.index', { headers: headers(schoolId), query })
export const fetchGuardian = (schoolId: string, id: string) =>
  request<Guardian>('guardians.show', { headers: headers(schoolId), params: { guardianId: id } })
export const saveGuardian = (schoolId: string, id: string | null, body: Record<string, unknown>) =>
  request<Guardian>(id ? 'guardians.update' : 'guardians.store', {
    headers: headers(schoolId),
    params: id ? { guardianId: id } : undefined,
    body,
  })
export const deleteGuardian = (schoolId: string, id: string) =>
  request('guardians.destroy', { headers: headers(schoolId), params: { guardianId: id } })
export const fetchEnrollments = (schoolId: string, query: Record<string, string>) =>
  request<Paginated<Enrollment>>('enrollments.index', { headers: headers(schoolId), query })
export const fetchEnrollment = (schoolId: string, id: string) =>
  request<Enrollment>('enrollments.show', {
    headers: headers(schoolId),
    params: { enrollmentId: id },
  })
export const saveEnrollment = (
  schoolId: string,
  id: string | null,
  body: Record<string, unknown>,
) =>
  request<Enrollment>(id ? 'enrollments.update' : 'enrollments.store', {
    headers: headers(schoolId),
    params: id ? { enrollmentId: id } : undefined,
    body,
  })
export const transitionEnrollment = (schoolId: string, id: string, action: string) =>
  request<Enrollment>('enrollments.transition', {
    headers: headers(schoolId),
    params: { enrollmentId: id },
    body: { action },
  })

export interface PublicEnrollmentOptions {
  school: { name: string; slug: string }
  schoolYear: { id: string; name: string }
  classes: Array<{ id: string; name: string }>
}
export const fetchPublicEnrollmentOptions = (schoolSlug: string) =>
  request<PublicEnrollmentOptions>('public_enrollments.options', { query: { schoolSlug } })
export const submitPublicEnrollment = (body: Record<string, unknown>) =>
  request<{ reference: string; status: string; schoolName: string }>('public_enrollments.store', {
    body,
  })
export const trackPublicEnrollment = (reference: string, phone: string) =>
  request<{
    reference: string
    status: string
    requestType: string
    studentName: string
    updatedAt: string
  }>('public_enrollments.show', { query: { reference, phone } })
