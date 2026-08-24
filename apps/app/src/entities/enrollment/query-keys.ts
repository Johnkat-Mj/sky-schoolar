export const enrollmentKeys = {
  all: ['enrollments'] as const,
  bySchool: (id: string) => ['enrollments', id] as const,
  list: (id: string, filters: object) => ['enrollments', id, 'list', filters] as const,
  detail: (id: string, enrollmentId: string) =>
    ['enrollments', id, 'detail', enrollmentId] as const,
  publicOptions: (slug: string) => ['public-enrollment-options', slug] as const,
  publicTracking: (reference: string, phone: string) =>
    ['public-enrollment-tracking', reference, phone] as const,
}
