import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiResponse } from '@japa/api-client'
import User from '#identity/models/user'

const password = 'Password123!'

/**
 * `set-cookie` is typed as a single string but carries one entry per cookie at
 * runtime, so it is normalised before use.
 */
function setCookieHeaders(response: ApiResponse): string[] {
  const setCookie: string | string[] | undefined = response.headers()['set-cookie']

  if (!setCookie) return []
  return Array.isArray(setCookie) ? setCookie : [setCookie]
}

/**
 * Replays the exact `set-cookie` values returned by the API so the session
 * cookie round-trip is exercised end to end, signature included.
 */
function sessionCookies(response: ApiResponse) {
  return setCookieHeaders(response)
    .map(cookie => cookie.split(';')[0])
    .join('; ')
}

async function createUser() {
  const email = `auth-${randomUUID()}@schoolar.test`
  await User.create({ fullName: 'Auth User', email, password })

  return { email }
}

test.group('auth | login', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('signs in with valid credentials and returns the user', async ({ client, assert }) => {
    const { email } = await createUser()

    const response = await client.post('/login').json({ email, password })

    response.assertStatus(200)
    assert.equal(response.body().email, email)
    assert.notProperty(response.body(), 'password')
    assert.notInclude(JSON.stringify(response.body()), 'password')
    assert.isNotEmpty(setCookieHeaders(response))
  })

  test('returns the same user shape as the /me endpoint', async ({ client, assert }) => {
    const { email } = await createUser()

    const login = await client.post('/login').json({ email, password })
    const me = await client.get('/me').header('Cookie', sessionCookies(login))

    /**
     * Guards against re-introducing the raw `{ $type, transformerData }`
     * descriptor that leaks when a transformer is returned without being
     * serialized first.
     */
    assert.notProperty(login.body(), '$type')
    assert.notProperty(login.body(), 'transformerData')
    assert.deepEqual(Object.keys(login.body()).sort(), Object.keys(me.body()).sort())
  })

  test('rejects a wrong password with a stable code', async ({ client, assert }) => {
    const { email } = await createUser()

    const response = await client.post('/login').json({ email, password: 'WrongPassword1!' })

    response.assertStatus(401)
    assert.equal(response.body().code, 'AUTH_INVALID_CREDENTIALS')
  })

  test('does not let an attacker enumerate accounts', async ({ client, assert }) => {
    const { email } = await createUser()

    const knownEmail = await client.post('/login').json({ email, password: 'WrongPassword1!' })
    const unknownEmail = await client
      .post('/login')
      .json({ email: `ghost-${randomUUID()}@schoolar.test`, password: 'WrongPassword1!' })

    assert.equal(knownEmail.status(), unknownEmail.status())
    assert.equal(knownEmail.body().code, unknownEmail.body().code)
    assert.equal(knownEmail.body().message, unknownEmail.body().message)
  })

  test('reports a wrong password over 32 characters as invalid credentials, not a validation error', async ({
    client,
    assert,
  }) => {
    const { email } = await createUser()

    const response = await client.post('/login').json({ email, password: 'a'.repeat(40) })

    response.assertStatus(401)
    assert.equal(response.body().code, 'AUTH_INVALID_CREDENTIALS')
  })

  test('rejects a malformed payload with a validation code', async ({ client, assert }) => {
    const response = await client.post('/login').json({ email: 'not-an-email', password: 'x' })

    response.assertStatus(422)
    assert.equal(response.body().code, 'VALIDATION_FAILED')
    assert.isArray(response.body().details.errors)
  })
})

test.group('auth | session lifecycle', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('serves the current user to an authenticated session', async ({ client, assert }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })

    const response = await client.get('/me').header('Cookie', sessionCookies(login))

    response.assertStatus(200)
    assert.equal(response.body().email, email)
    assert.notProperty(response.body(), 'password')
  })

  test('answers JSON, not a redirect, to an anonymous caller', async ({ client, assert }) => {
    const response = await client.get('/me')

    response.assertStatus(401)
    assert.equal(response.body().code, 'AUTH_REQUIRED')
    assert.notExists(response.headers()['location'])
  })

  test('clears the session cookies on logout', async ({ client, assert }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })

    const logout = await client.post('/logout').header('Cookie', sessionCookies(login))
    logout.assertStatus(200)

    const cleared = setCookieHeaders(logout).filter(cookie => cookie.includes('Max-Age=0'))

    /**
     * The cookie store keeps the session payload in a cookie named after the
     * session id, so logging out must expire that payload cookie.
     */
    assert.isNotEmpty(cleared, 'logout should expire the session payload cookie')

    const afterLogout = await client.get('/me').header('Cookie', sessionCookies(logout))

    afterLogout.assertStatus(401)
    assert.equal(afterLogout.body().code, 'AUTH_REQUIRED')
  })

  test('revokes a session cookie captured before logout', async ({ client, assert }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })
    const stolen = sessionCookies(login)

    await client.post('/logout').header('Cookie', stolen)

    const replayed = await client.get('/me').header('Cookie', stolen)

    assert.equal(replayed.status(), 401, 'a replayed session cookie must not authenticate')
  })

  test('reports the authentication state on the public probe', async ({ client, assert }) => {
    const { email } = await createUser()

    const anonymous = await client.get('/is-authenticated')
    anonymous.assertStatus(200)
    assert.isFalse(anonymous.body().isAuthenticated)

    const login = await client.post('/login').json({ email, password })
    const authenticated = await client
      .get('/is-authenticated')
      .header('Cookie', sessionCookies(login))

    authenticated.assertStatus(200)
    assert.isTrue(authenticated.body().isAuthenticated)
  })
})

test.group('auth | profile', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('updates the editable profile fields for the signed-in user', async ({ client, assert }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })
    const cookie = sessionCookies(login)

    const response = await client.patch('/profile').header('Cookie', cookie).json({
      fullName: 'Updated User',
      locale: 'sw',
      avatarUrl: 'https://cdn.schoolar.test/avatar.png',
    })

    response.assertStatus(200)
    assert.equal(response.body().fullName, 'Updated User')
    assert.equal(response.body().locale, 'sw')
    assert.equal(response.body().avatarUrl, 'https://cdn.schoolar.test/avatar.png')

    const me = await client.get('/me').header('Cookie', cookie)
    assert.equal(me.body().fullName, 'Updated User')
    assert.equal(me.body().locale, 'sw')
  })

  test('rejects unsupported profile values with a stable validation error', async ({
    client,
    assert,
  }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })

    const response = await client
      .patch('/profile')
      .header('Cookie', sessionCookies(login))
      .json({ fullName: 'x', locale: 'unsupported', avatarUrl: 'not-a-url' })

    response.assertStatus(422)
    assert.equal(response.body().code, 'VALIDATION_FAILED')
  })
})

test.group('auth | profile sessions', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('lists active sessions for the signed-in user only', async ({ client, assert }) => {
    const { email } = await createUser()
    const first = await client.post('/login').json({ email, password })
    await client.post('/login').header('Cookie', '').json({ email, password })

    const response = await client.get('/profile/sessions').header('Cookie', sessionCookies(first))

    response.assertStatus(200)
    assert.lengthOf(response.body(), 2)
    assert.notEqual(response.body()[0].sessionId, response.body()[1].sessionId)
    assert.lengthOf(
      response.body().filter((session: { isCurrent: boolean }) => session.isCurrent),
      1,
    )

    const otherUser = await createUser()
    const otherLogin = await client
      .post('/login')
      .header('Cookie', '')
      .json({ email: otherUser.email, password })
    const otherResponse = await client
      .get('/profile/sessions')
      .header('Cookie', sessionCookies(otherLogin))

    otherResponse.assertStatus(200)
    assert.lengthOf(otherResponse.body(), 1)
  })

  test('revokes a targeted session without affecting the current one', async ({ client }) => {
    const { email } = await createUser()
    const first = await client.post('/login').json({ email, password })
    const second = await client.post('/login').header('Cookie', '').json({ email, password })

    const sessions = await client.get('/profile/sessions').header('Cookie', sessionCookies(first))
    const targetSessionId = sessions.body()[0].sessionId

    const revoke = await client
      .delete(`/profile/sessions/${targetSessionId}`)
      .header('Cookie', sessionCookies(first))

    revoke.assertStatus(200)

    const replayedTarget = await client.get('/me').header('Cookie', sessionCookies(second))

    replayedTarget.assertStatus(401)

    const stillValid = await client.get('/me').header('Cookie', sessionCookies(first))
    stillValid.assertStatus(200)
  })

  test('revokes every other session for the current user', async ({ client }) => {
    const { email } = await createUser()
    const first = await client.post('/login').json({ email, password })
    const second = await client.post('/login').header('Cookie', '').json({ email, password })

    const response = await client
      .post('/profile/sessions/revoke-others')
      .header('Cookie', sessionCookies(first))

    response.assertStatus(200)

    const current = await client.get('/me').header('Cookie', sessionCookies(first))
    current.assertStatus(200)

    const other = await client.get('/me').header('Cookie', sessionCookies(second))
    other.assertStatus(401)
  })
})

test.group('auth | guest only routes', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('refuses a login attempt from an already authenticated session', async ({
    client,
    assert,
  }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })

    const response = await client
      .post('/login')
      .header('Cookie', sessionCookies(login))
      .json({ email, password })

    response.assertStatus(403)
    assert.equal(response.body().code, 'AUTH_ALREADY_AUTHENTICATED')
    assert.notExists(response.headers()['location'])
  })

  test('refuses a registration from an already authenticated session', async ({
    client,
    assert,
  }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })

    const response = await client
      .post('/register')
      .header('Cookie', sessionCookies(login))
      .json({
        fullName: 'Someone Else',
        email: `new-${randomUUID()}@schoolar.test`,
        password,
        passwordConfirmation: password,
      })

    response.assertStatus(403)
    assert.equal(response.body().code, 'AUTH_ALREADY_AUTHENTICATED')
  })
})

test.group('auth | school context', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('requires an explicit active school header', async ({ client, assert }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })

    const response = await client.get('/auth/context').header('Cookie', sessionCookies(login))

    response.assertStatus(400)
    assert.equal(response.body().code, 'TENANCY_SCHOOL_REQUIRED')
  })

  test('refuses a school the user is not a member of', async ({ client, assert }) => {
    const { email } = await createUser()
    const login = await client.post('/login').json({ email, password })

    const response = await client
      .get('/auth/context')
      .header('Cookie', sessionCookies(login))
      .header('x-school-id', randomUUID())

    response.assertStatus(403)
    assert.equal(response.body().code, 'TENANCY_MEMBERSHIP_NOT_FOUND')
  })
})
