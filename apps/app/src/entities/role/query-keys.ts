export const roleKeys = {
  all: ['roles'] as const,
  bySchool: (schoolId: string) => [...roleKeys.all, 'school', schoolId] as const,
  list: (schoolId: string) => [...roleKeys.bySchool(schoolId), 'list'] as const,
}
