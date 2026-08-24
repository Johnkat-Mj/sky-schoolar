export const memberKeys = {
  all: ['members'] as const,
  bySchool: (schoolId: string) => [...memberKeys.all, 'school', schoolId] as const,
  list: (schoolId: string) => [...memberKeys.bySchool(schoolId), 'list'] as const,
}
