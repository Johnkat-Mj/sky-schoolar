import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'

/**
 * The limiter re-reads RATE_LIMIT_ENABLED per request (see start/limiter.ts),
 * but the suite still only runs when the whole process is started with
 * enforcement on, for the same reason as csrf.spec.ts: the default stays off
 * so the rest of the suite (which hits /login dozens of times) is never
 * throttled by accident.
 *
 *   RATE_LIMIT_ENABLED=true node ace test functional --files=rate_limit
 */
const rateLimitEnabled = process.env.RATE_LIMIT_ENABLED === 'true'
const skipReason = 'Run with RATE_LIMIT_ENABLED=true to exercise rate limiting'

test.group('rate limiting on auth endpoints', group => {
  /**
   * `blockFor('5 minutes')` lives in the memory store, not the database:
   * unlike `testUtils.db().truncate()`, nothing resets it between tests on
   * its own, so an earlier test's exhausted bucket would silently corrupt
   * the next one (same IP, same shared 'auth' key).
   */
  group.each.setup(async () => {
    await testUtils.db().truncate()
    await limiter.clear()
  })

  test('throttles repeated login attempts from the same client', async ({ client, assert }) => {
    const email = `throttle-${randomUUID()}@schoolar.test`

    let lastResponse
    for (let attempt = 0; attempt < 5; attempt++) {
      lastResponse = await client.post('/login').json({ email, password: 'WrongPassword1!' })
    }
    assert.equal(lastResponse!.status(), 401, 'the first 5 attempts should still be evaluated normally')

    const sixth = await client.post('/login').json({ email, password: 'WrongPassword1!' })

    sixth.assertStatus(429)
    assert.equal(sixth.body().code, 'AUTH_RATE_LIMITED')
    assert.isNumber(sixth.body().details.retryAfterSeconds)
  }).skip(!rateLimitEnabled, skipReason)

  test('shares one bucket per IP across login, register and invitation acceptance', async ({
    client,
    assert,
  }) => {
    // A single named limiter (`auth`) is applied to all three guest routes on
    // purpose: an attacker round-robining across them from the same IP must
    // not get 5 free attempts on each, only 5 total.
    await client.post('/login').json({ email: `mix-${randomUUID()}@schoolar.test`, password: 'x' })
    await client.post('/register').json({
      email: `mix-${randomUUID()}@schoolar.test`,
      password: 'Password123!',
      passwordConfirmation: 'Password123!',
    })
    await client.post('/invitations/accept').json({ token: 'x'.repeat(32), password: 'Password123!' })
    await client.post('/login').json({ email: `mix-${randomUUID()}@schoolar.test`, password: 'x' })
    await client.post('/register').json({
      email: `mix-${randomUUID()}@schoolar.test`,
      password: 'Password123!',
      passwordConfirmation: 'Password123!',
    })

    const sixth = await client.post('/invitations/accept').json({
      token: 'x'.repeat(32),
      password: 'Password123!',
    })

    sixth.assertStatus(429)
    assert.equal(sixth.body().code, 'AUTH_RATE_LIMITED')
  }).skip(!rateLimitEnabled, skipReason)

  test('leaves authenticated routes untouched', async ({ client }) => {
    const response = await client.get('/is-authenticated')

    response.assertStatus(200)
  }).skip(!rateLimitEnabled, skipReason)
})
