import { useMutation, useQueryClient } from '@tanstack/react-query'

import { academicKeys } from '~/entities/academic/query-keys'
import type { AcademicResource } from '~/entities/academic/types'
import {
  activateSchoolYear,
  deleteAcademicResource,
  saveAcademicResource,
  saveSchoolYear,
} from '~/shared/api/academics'

export function useSaveSchoolYear(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string | null; body: Record<string, unknown> }) =>
      saveSchoolYear(schoolId, id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: academicKeys.bySchool(schoolId) }),
  })
}

export function useActivateSchoolYear(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => activateSchoolYear(schoolId, id),
    onSuccess: () => client.invalidateQueries({ queryKey: academicKeys.bySchool(schoolId) }),
  })
}

export function useSaveAcademicResource(schoolId: string, resource: AcademicResource) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string | null; body: Record<string, unknown> }) =>
      saveAcademicResource(schoolId, resource, id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: academicKeys.bySchool(schoolId) }),
  })
}

export function useDeleteAcademicResource(schoolId: string, resource: AcademicResource) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteAcademicResource(schoolId, resource, id),
    onSuccess: () => client.invalidateQueries({ queryKey: academicKeys.bySchool(schoolId) }),
  })
}
