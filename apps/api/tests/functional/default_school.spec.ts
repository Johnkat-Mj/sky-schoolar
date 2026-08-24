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

async function createSchool(client: any, cookie: string, name = 'Default School') {
  return client
    .post('/schools')
    .header('Cookie', cookie)
    .json({
      name,
      slug: `default-${randomUUID()}`,
      country: 'CD',
      baseCurrency: 'USD',
      timezone: 'Africa/Lubumbashi',
      defaultLocale: 'fr',
    })
}

test.group('identity | default school', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('sets the default school when the user is an active member', async ({ client, assert }) => {
    const email = `owner-${randomUUID()}@schoolar.test`
    await User.create({ email, password, fullName: 'Owner' })
    const cookie = await login(client, email)
    const schoolId = (await createSchool(client, cookie)).body().school.id

    const response = await client
      .patch('/me/default-school')
      .header('Cookie', cookie)
      .json({ schoolId })

    response.assertStatus(200)
    assert.equal(response.body().defaultSchoolId, schoolId)

    const me = await client.get('/me').header('Cookie', cookie)
    assert.equal(me.body().defaultSchoolId, schoolId)
  })

  test('refuses a school the user is not a member of', async ({ client, assert }) => {
    const firstEmail = `first-${randomUUID()}@schoolar.test`
    const secondEmail = `second-${randomUUID()}@schoolar.test`
    await User.createMany([
      { email: firstEmail, password, fullName: 'First' },
      { email: secondEmail, password, fullName: 'Second' },
    ])
    const firstCookie = await login(client, firstEmail)
    const secondCookie = await login(client, secondEmail)
    const otherSchoolId = (await createSchool(client, firstCookie)).body().school.id

    const response = await client
      .patch('/me/default-school')
      .header('Cookie', secondCookie)
      .json({ schoolId: otherSchoolId })

    response.assertStatus(404)
    assert.equal(response.body().code, 'RBAC_MEMBERSHIP_NOT_FOUND')
  })
})
