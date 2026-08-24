export const schoolKeys = {
  all: ['schools'] as const,
  active: (schoolId: string | null) => [...schoolKeys.all, 'active', schoolId ?? 'none'] as const,
}

