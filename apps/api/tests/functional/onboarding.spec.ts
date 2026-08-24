import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiResponse } from '@japa/api-client'
import User from '#identity/models/user'

const password = 'Password123!'

function cookies(response: ApiResponse) {
  const header: string | string[] | undefined = response.headers()['set-cookie']
  const values = Array.isArray(header) ? header : header ? [header] : []
  return values.map(value => value.split(';')[0]).join('; ')
}

async function login(client: any, email: string) {
  return cookies(await client.post('/login').json({ email, password }))
}

async function createSchool(client: any, cookie: string, name = 'Onboarding School') {
  return client
    .post('/schools')
    .header('Cookie', cookie)
    .json({
      name,
      slug: `onboarding-${randomUUID()}`,
      country: 'CD',
      baseCurrency: 'USD',
      timezone: 'Africa/Lubumbashi',
      defaultLocale: 'fr',
    })
}

function api(client: any, cookie: string, schoolId: string) {
  const base = `/schools/${schoolId}/onboarding`
  return {
    get: () => client.get(base).header('Cookie', cookie),
    patch: (path: string, body: Record<string, unknown>) =>
      client.patch(`${base}/${path}`).header('Cookie', cookie).json(body),
    post: (path: string, body: Record<string, unknown>) =>
      client.post(`${base}/${path}`).header('Cookie', cookie).json(body),
  }
}

test.group('functional / school onboarding', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('creates the owner and persistent onboarding state together', async ({ client, assert }) => {
    const email = `owner-${randomUUID()}@schoolar.test`
    await User.create({ email, password, fullName: 'Owner' })
    const cookie = await login(client, email)
    const created = await createSchool(client, cookie)
    created.assertStatus(200)

    const state = await api(client, cookie, created.body().school.id).get()
    state.assertStatus(200)
    assert.equal(state.body().status, 'in_progress')
    assert.equal(state.body().currentStep, 'school-profile')
    assert.equal(state.body().version, 1)
  })

  test('persists progress, rejects stale writes and replays a completed step', async ({
    client,
    assert,
  }) => {
    const email = `owner-${randomUUID()}@schoolar.test`
    await User.create({ email, password, fullName: 'Owner' })
    const cookie = await login(client, email)
    const schoolId = (await createSchool(client, cookie)).body().school.id
    const onboarding = api(client, cookie, schoolId)
    const profile = {
      version: 1,
      name: 'Persistent School',
      country: 'CD',
      timezone: 'Africa/Lubumbashi',
      defaultLocale: 'fr',
    }

    const saved = await onboarding.patch('school-profile', profile)
    saved.assertStatus(200)
    assert.equal(saved.body().version, 2)
    assert.include(saved.body().completedSteps, 'school-profile')

    const replay = await onboarding.patch('school-profile', profile)
    replay.assertStatus(200)
    assert.equal(replay.body().version, 2)

    const conflict = await onboarding.patch('branding', {
      version: 1,
      paletteId: 'trust',
      radius: 'soft',
    })
    conflict.assertStatus(409)
    assert.equal(conflict.body().code, 'ONBOARDING_VERSION_CONFLICT')
  })

  test('never lets an owner manage another school onboarding', async ({ client, assert }) => {
    const firstEmail = `first-${randomUUID()}@schoolar.test`
    const secondEmail = `second-${randomUUID()}@schoolar.test`
    await User.createMany([
      { email: firstEmail, password, fullName: 'First' },
      { email: secondEmail, password, fullName: 'Second' },
    ])
    const firstCookie = await login(client, firstEmail)
    const secondCookie = await login(client, secondEmail)
    const firstSchoolId = (await createSchool(client, firstCookie, 'First School')).body().school.id

    const response = await api(client, secondCookie, firstSchoolId).get()
    response.assertStatus(403)
    assert.equal(response.body().code, 'ONBOARDING_FORBIDDEN')
  })

  test('completes the required workflow and completion is idempotent', async ({
    client,
    assert,
  }) => {
    const email = `owner-${randomUUID()}@schoolar.test`
    await User.create({ email, password, fullName: 'Owner' })
    const cookie = await login(client, email)
    const schoolId = (await createSchool(client, cookie)).body().school.id
    const onboarding = api(client, cookie, schoolId)

    await onboarding.patch('school-profile', {
      version: 1,
      name: 'Ready School',
      country: 'CD',
      timezone: 'Africa/Lubumbashi',
      defaultLocale: 'fr',
    })
    await onboarding.patch('school-year', {
      version: 2,
      name: '2026-2027',
      startDate: '2026-09-01',
      endDate: '2027-07-01',
    })
    await onboarding.patch('academic-structure', { version: 3, preset: 'rdc-primary' })
    await onboarding.patch('operations', {
      version: 4,
      receiptPrefix: 'REC',
      acceptedMethods: ['cash'],
      createMainAccount: true,
      accountName: 'Caisse principale',
    })

    const completed = await onboarding.post('complete', { version: 5 })
    completed.assertStatus(200)
    assert.equal(completed.body().status, 'completed')
    assert.isNotNull(completed.body().completedAt)

    const replay = await onboarding.post('complete', { version: 5 })
    replay.assertStatus(200)
    assert.equal(replay.body().version, completed.body().version)
  })
})
