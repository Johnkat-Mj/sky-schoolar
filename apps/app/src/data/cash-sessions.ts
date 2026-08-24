/**
 * Compatibility fixtures for the still-mocked dashboard only.
 * F7 finance routes use the API-backed cash-session entity instead.
 */
export interface DashboardCashSession {
  id: string
  status: 'pending_confirmation' | 'open' | 'closed'
  cashierName: string
  creatorName: string
  movementsCount: number
}

export const cashSessions: DashboardCashSession[] = [
  {
    id: 'cash-dashboard-1',
    status: 'open',
    cashierName: 'Grâce Kabeya',
    creatorName: 'Direction',
    movementsCount: 27,
  },
]

export const activeCashSession = cashSessions.find(session => session.status === 'open') ?? null
