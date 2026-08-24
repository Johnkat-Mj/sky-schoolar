export const feeKeys = {
  all: ['fees'] as const,
  bySchool: (schoolId: string) => [...feeKeys.all, schoolId] as const,
  list: (schoolId: string) => [...feeKeys.bySchool(schoolId), 'list'] as const,
  ledger: (schoolId: string, studentId: string) =>
    [...feeKeys.bySchool(schoolId), 'ledger', studentId] as const,
  overdue: (schoolId: string) => [...feeKeys.bySchool(schoolId), 'overdue'] as const,
}
