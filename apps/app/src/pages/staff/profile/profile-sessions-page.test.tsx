// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { ProfileSessionsPage } from './profile-sessions-page'
import { press, renderWithQuery, waitFor } from '~/test/render-with-query'

const api = vi.hoisted(() => ({
  fetchActiveSessions: vi.fn(),
  revokeActiveSession: vi.fn(),
  revokeOtherActiveSessions: vi.fn(),
}))

vi.mock('~/shared/api/session', () => api)

const sessions = [
  {
    id: 'record-current',
    sessionId: 'session-current',
    isCurrent: true,
    ipAddress: '127.0.0.1',
    userAgent: null,
    deviceKind: 'desktop' as const,
    operatingSystem: 'macOS',
    browser: 'Safari',
    lastSeenAt: '2026-08-21T10:00:00.000Z',
    expiresAt: '2026-08-22T10:00:00.000Z',
  },
  {
    id: 'record-other',
    sessionId: 'session-other',
    isCurrent: false,
    ipAddress: '192.168.1.10',
    userAgent: null,
    deviceKind: 'desktop' as const,
    operatingSystem: 'Windows',
    browser: 'Chrome',
    lastSeenAt: '2026-08-21T09:00:00.000Z',
    expiresAt: '2026-08-22T09:00:00.000Z',
  },
]

let cleanup: (() => Promise<void>) | null = null

beforeEach(() => {
  api.fetchActiveSessions.mockResolvedValue(sessions)
  api.revokeActiveSession.mockResolvedValue(undefined)
  api.revokeOtherActiveSessions.mockResolvedValue(undefined)
})

afterEach(async () => {
  await cleanup?.()
  cleanup = null
  vi.clearAllMocks()
})

describe('ProfileSessionsPage', () => {
  test('renders current and revocable sessions from Query data', async () => {
    const view = await renderWithQuery(<ProfileSessionsPage />)
    cleanup = view.unmount

    await waitFor(() => expect(view.container.textContent).toContain('Windows · Chrome'))

    expect(view.container.textContent).toContain('Actuelle')
    expect(view.container.textContent).toContain('Déconnecter les autres appareils')
  })

  test('revokes a targeted session and invalidates its Query', async () => {
    const view = await renderWithQuery(<ProfileSessionsPage />)
    cleanup = view.unmount

    await waitFor(() => expect(view.container.textContent).toContain('Windows · Chrome'))
    const button = [...view.container.querySelectorAll('button')].find(
      item => item.textContent?.trim() === 'Déconnecter',
    )
    if (!button) throw new Error('Targeted revoke button not found')

    await press(button)
    await waitFor(() => {
      expect(api.revokeActiveSession.mock.calls[0]?.[0]).toBe('session-other')
      expect(view.container.textContent).toContain('La session a été déconnectée.')
      expect(api.fetchActiveSessions.mock.calls.length).toBeGreaterThan(1)
    })
  })

  test('renders the empty state without revoke actions', async () => {
    api.fetchActiveSessions.mockResolvedValue([])
    const view = await renderWithQuery(<ProfileSessionsPage />)
    cleanup = view.unmount

    await waitFor(() => expect(view.container.textContent).toContain('Aucune session active.'))

    expect(view.container.textContent).not.toContain('Déconnecter les autres appareils')
  })
})
