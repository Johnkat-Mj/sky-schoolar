export const paymentKeys = {
  all: ['payments'] as const,
  bySchool: (schoolId: string) => [...paymentKeys.all, schoolId] as const,
  list: (schoolId: string, filters: object = {}) =>
    [...paymentKeys.bySchool(schoolId), 'list', filters] as const,
  detail: (schoolId: string, paymentId: string) =>
    [...paymentKeys.bySchool(schoolId), 'detail', paymentId] as const,
  receipt: (schoolId: string, paymentId: string) =>
    [...paymentKeys.bySchool(schoolId), 'receipt', paymentId] as const,
}
