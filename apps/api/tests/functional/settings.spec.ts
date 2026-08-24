import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiResponse } from '@japa/api-client'
import User from '#identity/models/user'
import RbacService from '#identity/services/rbac_service'

const password = 'Password123!'
const rbac = new RbacService()

function setCookieHeaders(response: ApiResponse): string[] {
  const setCookie: string | string[] | undefined = response.headers()['set-cookie']
  if (!setCookie) return []
  return Array.isArray(setCookie) ? setCookie : [setCookie]
}

function sessionCookies(response: ApiResponse) {
  return setCookieHeaders(response)
    .map(cookie => cookie.split(';')[0])
    .join('; ')
}

async function makeSchoolWithOwner(name: string) {
  const email = `owner-${randomUUID()}@schoolar.test`
  const user = await User.create({ fullName: `${name} owner`, email, password })
  const { school } = await rbac.createSchoolForOwner(user, { name, slug: `school-${randomUUID()}` })

  return { email, school }
}

/**
 * Creates a member with a role that has no permissions at all, to prove the
 * settings routes are actually protected by `settings.read` / `settings.update`
 * and not merely reachable by anyone in the school.
 */
async function makeMemberWithoutSettingsAccess(schoolId: string) {
  const role = await rbac.createRole(schoolId, { name: 'Viewer', key: `viewer-${randomUUID()}` })
  const email = `member-${randomUUID()}@schoolar.test`
  const invitation = await rbac.inviteUser(schoolId, { email, roleId: role.id })
  await rbac.acceptInvitation({ token: invitation.invitationToken, password })

  return { email }
}

async function loginAs(client: any, email: string) {
  const login = await client.post('/login').json({ email, password })
  return sessionCookies(login)
}

function authed(client: any, cookie: string, schoolId: string) {
  return {
    get: (url: string) => client.get(url).header('Cookie', cookie).header('x-school-id', schoolId),
    patch: (url: string, body: Record<string, unknown>) =>
      client.patch(url).header('Cookie', cookie).header('x-school-id', schoolId).json(body),
    post: (url: string, body: Record<string, unknown>) =>
      client.post(url).header('Cookie', cookie).header('x-school-id', schoolId).json(body),
    delete: (url: string) =>
      client.delete(url).header('Cookie', cookie).header('x-school-id', schoolId),
  }
}

test.group('settings | identity', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('reads and persists identity fields across requests', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const initial = await api.get('/settings/identity')
    initial.assertStatus(200)
    assert.equal(initial.body().name, 'School A')

    const updated = await api.patch('/settings/identity', {
      legalName: 'School A ASBL',
      registrationNumber: 'MINEDU-0001',
      province: 'Haut-Katanga',
      defaultLocale: 'sw',
    })
    updated.assertStatus(200)
    assert.equal(updated.body().legalName, 'School A ASBL')
    assert.equal(updated.body().registrationNumber, 'MINEDU-0001')
    assert.equal(updated.body().defaultLocale, 'sw')

    const reread = await api.get('/settings/identity')
    assert.equal(reread.body().registrationNumber, 'MINEDU-0001')
    assert.equal(reread.body().defaultLocale, 'sw')
  })

  test('rejects an invalid payload', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const response = await api.patch('/settings/identity', { country: 'RDC' })

    response.assertStatus(422)
    assert.equal(response.body().code, 'VALIDATION_FAILED')
  })

  test('refuses a member without settings.read', async ({ client, assert }) => {
    const { school } = await makeSchoolWithOwner('School A')
    const { email } = await makeMemberWithoutSettingsAccess(school.id)
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const response = await api.get('/settings/identity')

    response.assertStatus(403)
    assert.equal(response.body().code, 'RBAC_PERMISSION_MISSING')
  })

  test('never mixes up two schools', async ({ client, assert }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)

    await authed(client, cookieA, schoolA.school.id).patch('/settings/identity', {
      legalName: 'Only School A',
    })

    const cookieB = await loginAs(client, schoolB.email)
    const readB = await authed(client, cookieB, schoolB.school.id).get('/settings/identity')

    assert.notEqual(readB.body().legalName, 'Only School A')
  })
})

test.group('settings | branding and receipts', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('creates branding settings on first read and persists updates', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const initial = await api.get('/settings/branding')
    initial.assertStatus(200)
    assert.equal(initial.body().radius, 'soft')
    assert.equal(initial.body().paletteId, 'schoolar')

    const updated = await api.patch('/settings/branding', {
      radius: 'rounded',
      logoUrl: 'https://cdn.example.test/logo.png',
    })
    updated.assertStatus(200)
    assert.equal(updated.body().radius, 'rounded')
    assert.equal(updated.body().logoUrl, 'https://cdn.example.test/logo.png')
  })

  test('resolves the palette id into its catalogue colors, ignoring client-sent hex', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const updated = await api.patch('/settings/branding', {
      paletteId: 'trust',
      primaryColor: '#000000',
    })
    updated.assertStatus(200)
    assert.equal(updated.body().paletteId, 'trust')
    assert.equal(updated.body().primaryColor, '#2563EB')
    assert.equal(updated.body().accentColor, '#0EA5E9')
  })

  test('rejects an unknown palette id', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const response = await api.patch('/settings/branding', { paletteId: 'not-a-palette' })

    response.assertStatus(422)
    assert.equal(response.body().code, 'VALIDATION_FAILED')
  })

  test('persists receipt numbering and content preferences', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const updated = await api.patch('/settings/receipts', {
      format: 'a4',
      prefix: 'rec',
      showQr: false,
      duplicateCopies: 2,
    })
    updated.assertStatus(200)
    assert.equal(updated.body().format, 'a4')
    assert.equal(updated.body().prefix, 'REC')
    assert.equal(updated.body().showQr, false)
    assert.equal(updated.body().duplicateCopies, 2)

    const reread = await api.get('/settings/receipts')
    assert.equal(reread.body().format, 'a4')
  })
})

test.group('settings | currencies', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('always exposes the base currency and accepts new ones', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const initial = await api.get('/settings/currencies')
    initial.assertStatus(200)
    assert.lengthOf(initial.body(), 1)
    assert.equal(initial.body()[0].code, school.baseCurrency)
    assert.isTrue(initial.body()[0].isBase)

    const created = await api.post('/settings/currencies', {
      code: 'cdf',
      name: 'Franc congolais',
      symbol: 'FC',
      rateToBase: 2850,
      decimals: 0,
    })
    created.assertStatus(200)
    assert.equal(created.body().code, 'CDF')
    assert.equal(created.body().rateToBase, 2850)
    assert.isFalse(created.body().isBase)

    const list = await api.get('/settings/currencies')
    assert.lengthOf(list.body(), 2)
  })

  test('rejects a duplicate currency code with a stable error', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    await api.post('/settings/currencies', {
      code: 'CDF',
      name: 'Franc congolais',
      symbol: 'FC',
      rateToBase: 2850,
    })
    const duplicate = await api.post('/settings/currencies', {
      code: 'CDF',
      name: 'Franc congolais',
      symbol: 'FC',
      rateToBase: 2850,
    })

    duplicate.assertStatus(409)
    assert.equal(duplicate.body().code, 'SETTINGS_CURRENCY_CODE_TAKEN')
  })

  test('refuses to disable or delete the base currency', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const [base] = (await api.get('/settings/currencies')).body()

    const disable = await api.patch(`/settings/currencies/${base.id}`, { enabled: false })
    disable.assertStatus(422)
    assert.equal(disable.body().code, 'SETTINGS_CURRENCY_BASE_IMMUTABLE')

    const remove = await api.delete(`/settings/currencies/${base.id}`)
    remove.assertStatus(422)
    assert.equal(remove.body().code, 'SETTINGS_CURRENCY_BASE_IMMUTABLE')
  })

  test('reports an unknown currency as not found, not as another school leaking', async ({
    client,
    assert,
  }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieB = await loginAs(client, schoolB.email)
    const apiB = authed(client, cookieB, schoolB.school.id)

    const cookieA = await loginAs(client, schoolA.email)
    const [currencyA] = (
      await authed(client, cookieA, schoolA.school.id).get('/settings/currencies')
    ).body()

    const response = await apiB.patch(`/settings/currencies/${currencyA.id}`, { rateToBase: 5 })

    response.assertStatus(404)
    assert.equal(response.body().code, 'SETTINGS_CURRENCY_NOT_FOUND')
  })
})

test.group('settings | financial accounts', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('the first account created becomes the default automatically', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const created = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
      reference: 'CAISSE-01',
    })
    created.assertStatus(200)
    assert.isTrue(created.body().isDefault)

    const second = await api.post('/settings/financial-accounts', {
      name: 'Compte bancaire',
      kind: 'bank',
      currency: school.baseCurrency,
    })
    second.assertStatus(200)
    assert.isFalse(second.body().isDefault)
  })

  test('rejects an account whose currency is not configured for the school', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const response = await api.post('/settings/financial-accounts', {
      name: 'Compte EUR',
      kind: 'bank',
      currency: 'EUR',
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'SETTINGS_FINANCIAL_ACCOUNT_CURRENCY_UNKNOWN')
  })

  test('refuses to disable or delete the default account', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const created = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const accountId = created.body().id

    const disable = await api.patch(`/settings/financial-accounts/${accountId}`, { enabled: false })
    disable.assertStatus(422)
    assert.equal(disable.body().code, 'SETTINGS_FINANCIAL_ACCOUNT_DEFAULT_FORBIDDEN')

    const remove = await api.delete(`/settings/financial-accounts/${accountId}`)
    remove.assertStatus(422)
    assert.equal(remove.body().code, 'SETTINGS_FINANCIAL_ACCOUNT_DEFAULT_FORBIDDEN')
  })

  test('lets finance settings point to an account of the same school only', async ({
    client,
    assert,
  }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)
    const apiA = authed(client, cookieA, schoolA.school.id)

    const accountA = await apiA.post('/settings/financial-accounts', {
      name: 'Caisse A',
      kind: 'cash',
      currency: schoolA.school.baseCurrency,
    })

    const cookieB = await loginAs(client, schoolB.email)
    const apiB = authed(client, cookieB, schoolB.school.id)

    const response = await apiB.patch('/settings/finance', { defaultAccountId: accountA.body().id })

    response.assertStatus(422)
    assert.equal(response.body().code, 'SETTINGS_DEFAULT_ACCOUNT_NOT_IN_SCHOOL')
  })

  test('requires an active school for every settings route', async ({ client, assert }) => {
    const { email } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)

    const response = await client.get('/settings/financial-accounts').header('Cookie', cookie)

    response.assertStatus(400)
    assert.equal(response.body().code, 'TENANCY_SCHOOL_REQUIRED')
  })
})
