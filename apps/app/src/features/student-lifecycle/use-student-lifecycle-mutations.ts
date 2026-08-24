import { useMutation, useQueryClient } from '@tanstack/react-query'
import { studentKeys } from '~/entities/student/query-keys'
import { guardianKeys } from '~/entities/guardian/query-keys'
import { enrollmentKeys } from '~/entities/enrollment/query-keys'
import {
  deleteGuardian,
  linkStudentGuardian,
  saveEnrollment,
  saveGuardian,
  saveStudent,
  submitPublicEnrollment,
  transitionEnrollment,
} from '~/shared/api/student-lifecycle'

export function useLifecycleMutation(
  schoolId: string,
  kind: 'student' | 'guardian' | 'enrollment',
) {
  const client = useQueryClient()
  return useMutation<unknown, Error, { id: string | null; body: Record<string, unknown> }>({
    mutationFn: async ({ id, body }) => {
      if (kind === 'student') return saveStudent(schoolId, id, body as never)
      if (kind === 'guardian') return saveGuardian(schoolId, id, body)
      return saveEnrollment(schoolId, id, body)
    },
    onSuccess: () =>
      client.invalidateQueries({
        queryKey:
          kind === 'student'
            ? studentKeys.bySchool(schoolId)
            : kind === 'guardian'
              ? guardianKeys.bySchool(schoolId)
              : enrollmentKeys.bySchool(schoolId),
      }),
  })
}
export function useTransitionEnrollment(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: string }) =>
      transitionEnrollment(schoolId, id, action),
    onSuccess: () => client.invalidateQueries({ queryKey: enrollmentKeys.bySchool(schoolId) }),
  })
}
export function useLinkGuardian(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ studentId, body }: { studentId: string; body: Record<string, unknown> }) =>
      linkStudentGuardian(schoolId, studentId, body),
    onSuccess: () => client.invalidateQueries({ queryKey: studentKeys.bySchool(schoolId) }),
  })
}
export function useDeleteGuardian(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteGuardian(schoolId, id),
    onSuccess: () => client.invalidateQueries({ queryKey: guardianKeys.bySchool(schoolId) }),
  })
}
export function useSubmitPublicEnrollment() {
  return useMutation({ mutationFn: submitPublicEnrollment })
}
