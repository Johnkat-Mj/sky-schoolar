export const cashSessionKeys = {
  all: ['cash-sessions'] as const,
  bySchool: (schoolId: string) => [...cashSessionKeys.all, schoolId] as const,
  list: (schoolId: string) => [...cashSessionKeys.bySchool(schoolId), 'list'] as const,
  detail: (schoolId: string, sessionId: string) =>
    [...cashSessionKeys.bySchool(schoolId), 'detail', sessionId] as const,
}
