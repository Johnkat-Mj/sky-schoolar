export const permissionKeys = {
  all: ['permissions'] as const,
  bySchool: (schoolId: string) => [...permissionKeys.all, 'school', schoolId] as const,
  catalog: (schoolId: string) => [...permissionKeys.bySchool(schoolId), 'catalog'] as const,
}
