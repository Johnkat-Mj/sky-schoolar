/**
 * Compatibility fixtures for dashboard alerts, which are outside F7.
 * The overdue and derogation routes themselves now consume server data.
 */
export const overdueCases = [
  { id: 'dashboard-overdue-1', risk: 'critical', daysOverdue: 64 },
  { id: 'dashboard-overdue-2', risk: 'high', daysOverdue: 33 },
] as const

export const derogations = [
  { id: 'dashboard-derogation-1', status: 'pending', expiresAt: null },
  { id: 'dashboard-derogation-2', status: 'approved', expiresAt: '25 juillet 2026' },
] as const
