export const sessionKeys = {
  all: ['session'] as const,
  me: () => [...sessionKeys.all, 'me'] as const,
  contexts: () => [...sessionKeys.all, 'context'] as const,
  context: (schoolId?: string | null) => [...sessionKeys.contexts(), schoolId ?? 'none'] as const,
  schools: () => [...sessionKeys.all, 'schools'] as const,
  activeSessions: () => [...sessionKeys.all, 'active-sessions'] as const,
}
