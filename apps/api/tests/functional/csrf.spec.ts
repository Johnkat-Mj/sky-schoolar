import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#identity/models/user'

/**
 * Shield reads its CSRF configuration once, at boot, so enforcement cannot be
 * toggled per test. This suite therefore only runs when the whole process is
 * started with enforcement on:
 *
 *   CSRF_ENABLED=true node ace test functional --files=csrf
 *
 * It exists so the switch stays verifiable while enforcement remains an
 * explicit deployment setting. Tuyau already sends X-XSRF-TOKEN for the SPA.
 */
const csrfEnabled = process.env.CSRF_ENABLED === 'true'
const skipReason = 'Run with CSRF_ENABLED=true to exercise CSRF enforcement'

const password = 'Password123!'

test.group('csrf enforcement', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('publishes a readable XSRF-TOKEN cookie', async ({ client, assert }) => {
    const response = await client.get('/is-authenticated')

    const setCookie: string | string[] | undefined = response.headers()['set-cookie']
    const cookies = Array.isArray(setCookie) ? setCookie : [setCookie ?? '']

    assert.isTrue(
      cookies.some(cookie => cookie.startsWith('XSRF-TOKEN=')),
      'the SPA needs a readable XSRF-TOKEN cookie to echo back',
    )
  }).skip(!csrfEnabled, skipReason)

  test('rejects a mutation sent without a CSRF token', async ({ client, assert }) => {
    const email = `csrf-${randomUUID()}@schoolar.test`
    await User.create({ fullName: 'Csrf User', email, password })

    const response = await client.post('/login').json({ email, password })

    response.assertStatus(403)
    assert.equal(response.body().code, 'AUTH_CSRF_INVALID')
  }).skip(!csrfEnabled, skipReason)

  test('leaves safe verbs untouched', async ({ client }) => {
    const response = await client.get('/is-authenticated')

    response.assertStatus(200)
  }).skip(!csrfEnabled, skipReason)
})
