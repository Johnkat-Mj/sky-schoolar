export const schoolSettingsKeys = {
  all: ['school-settings'] as const,
  bySchool: (schoolId: string) => [...schoolSettingsKeys.all, 'school', schoolId] as const,
  identity: (schoolId: string) => [...schoolSettingsKeys.bySchool(schoolId), 'identity'] as const,
  branding: (schoolId: string) => [...schoolSettingsKeys.bySchool(schoolId), 'branding'] as const,
  receipts: (schoolId: string) => [...schoolSettingsKeys.bySchool(schoolId), 'receipts'] as const,
  finance: (schoolId: string) => [...schoolSettingsKeys.bySchool(schoolId), 'finance'] as const,
  accounts: (schoolId: string) => [...schoolSettingsKeys.bySchool(schoolId), 'accounts'] as const,
}
