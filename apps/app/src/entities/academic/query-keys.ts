export const academicKeys = {
  all: ['academics'] as const,
  bySchool: (schoolId: string) => [...academicKeys.all, schoolId] as const,
  years: (schoolId: string) => [...academicKeys.bySchool(schoolId), 'years'] as const,
  sections: (schoolId: string) => [...academicKeys.bySchool(schoolId), 'sections'] as const,
  levels: (schoolId: string, sectionId = 'all') =>
    [...academicKeys.bySchool(schoolId), 'levels', sectionId] as const,
  options: (schoolId: string) => [...academicKeys.bySchool(schoolId), 'options'] as const,
  classes: (schoolId: string, filters: Record<string, string | undefined> = {}) =>
    [...academicKeys.bySchool(schoolId), 'classes', filters] as const,
}
