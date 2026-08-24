export const guardianKeys = {
  all: ['guardians'] as const,
  bySchool: (id: string) => ['guardians', id] as const,
  list: (id: string, filters: object) => ['guardians', id, 'list', filters] as const,
  detail: (id: string, guardianId: string) => ['guardians', id, 'detail', guardianId] as const,
}
