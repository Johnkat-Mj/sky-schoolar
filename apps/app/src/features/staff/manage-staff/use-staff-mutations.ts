import { useMutation, useQueryClient } from '@tanstack/react-query'

import { staffKeys } from '~/entities/staff/query-keys'
import {
  createStaffAssignment,
  deleteStaffAssignment,
  deleteStaffMember,
  saveStaffMember,
} from '~/shared/api/staff'

export function useSaveStaffMember(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string | null; body: Record<string, unknown> }) =>
      saveStaffMember(schoolId, id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: staffKeys.bySchool(schoolId) }),
  })
}

export function useDeleteStaffMember(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteStaffMember(schoolId, id),
    onSuccess: () => client.invalidateQueries({ queryKey: staffKeys.bySchool(schoolId) }),
  })
}

export function useCreateStaffAssignment(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      staffMemberId,
      body,
    }: {
      staffMemberId: string
      body: Record<string, unknown>
    }) => createStaffAssignment(schoolId, staffMemberId, body),
    onSuccess: () => client.invalidateQueries({ queryKey: staffKeys.bySchool(schoolId) }),
  })
}

export function useDeleteStaffAssignment(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      staffMemberId,
      assignmentId,
    }: {
      staffMemberId: string
      assignmentId: string
    }) => deleteStaffAssignment(schoolId, staffMemberId, assignmentId),
    onSuccess: () => client.invalidateQueries({ queryKey: staffKeys.bySchool(schoolId) }),
  })
}
