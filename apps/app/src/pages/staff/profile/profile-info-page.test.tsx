// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { ProfileInfoPage } from './profile-info-page'
import { changeInput, press, renderWithQuery, waitFor } from '~/test/render-with-query'

const api = vi.hoisted(() => ({
  fetchMe: vi.fn(),
  updateUserProfile: vi.fn(),
  fetchSchools: vi.fn(),
  setDefaultSchool: vi.fn(),
}))

vi.mock('~/shared/api/session', () => api)

const user = {
  id: 'user-1',
  name: 'Grace Kabeya',
  email: 'grace@schoolar.test',
  locale: 'fr' as const,
  avatarUrl: null,
  emailVerifiedAt: null,
  lastLoginAt: null,
  defaultSchoolId: null,
  createdAt: '2026-08-21T10:00:00.000Z',
  updatedAt: '2026-08-21T10:00:00.000Z',
}

let cleanup: (() => Promise<void>) | null = null

beforeEach(() => {
  api.fetchMe.mockResolvedValue(user)
  api.fetchSchools.mockResolvedValue([])
  api.updateUserProfile.mockImplementation(async payload => ({
    ...user,
    name: payload.fullName ?? user.email,
    locale: payload.locale,
    avatarUrl: payload.avatarUrl,
  }))
})

afterEach(async () => {
  await cleanup?.()
  cleanup = null
  vi.clearAllMocks()
})

describe('ProfileInfoPage', () => {
  test('loads the real profile and keeps the email read-only', async () => {
    const view = await renderWithQuery(<ProfileInfoPage />)
    cleanup = view.unmount

    await waitFor(() => expect(view.container.textContent).toContain('Grace Kabeya'))

    const email = view.container.querySelector<HTMLInputElement>('input[type="email"]')
    const save = buttonByText(view.container, 'Enregistrer')

    expect(email?.value).toBe('grace@schoolar.test')
    expect(email?.readOnly).toBe(true)
    expect(save.disabled).toBe(true)
  })

  test('submits normalized editable fields through the Query mutation', async () => {
    const view = await renderWithQuery(<ProfileInfoPage />)
    cleanup = view.unmount

    await waitFor(() => expect(view.container.textContent).toContain('Grace Kabeya'))

    const name = view.container.querySelector<HTMLInputElement>('input[aria-label="Nom complet"]')
    expect(name).not.toBeNull()
    await changeInput(name!, '  Grace Updated  ')
    await press(buttonByText(view.container, 'Enregistrer'))

    await waitFor(() => {
      expect(api.updateUserProfile.mock.calls[0]?.[0]).toEqual({
        fullName: 'Grace Updated',
        avatarUrl: null,
        locale: 'fr',
      })
      expect(view.container.textContent).toContain('Votre profil a été enregistré.')
    })
  })
})

function buttonByText(container: HTMLElement, text: string) {
  const button = [...container.querySelectorAll('button')].find(item =>
    item.textContent?.includes(text),
  )
  if (!button) throw new Error(`Button not found: ${text}`)
  return button
}
