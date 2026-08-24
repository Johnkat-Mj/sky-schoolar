export const studentKeys = {
  all: ['students'] as const,
  bySchool: (id: string) => ['students', id] as const,
  list: (id: string, filters: object) => ['students', id, 'list', filters] as const,
  detail: (id: string, studentId: string) => ['students', id, 'detail', studentId] as const,
}
