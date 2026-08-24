export const currencyKeys = {
  all: ['currencies'] as const,
  bySchool: (schoolId: string) => [...currencyKeys.all, 'school', schoolId] as const,
  list: (schoolId: string) => [...currencyKeys.bySchool(schoolId), 'list'] as const,
}
