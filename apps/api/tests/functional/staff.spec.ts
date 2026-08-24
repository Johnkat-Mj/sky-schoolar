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

  return { email, user, school }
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
    post: (url: string, body?: Record<string, unknown>) =>
      client
        .post(url)
        .header('Cookie', cookie)
        .header('x-school-id', schoolId)
        .json(body ?? {}),
    delete: (url: string) =>
      client.delete(url).header('Cookie', cookie).header('x-school-id', schoolId),
  }
}

test.group('staff | directory', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('creates a staff member with an assignment and persists it', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const created = await api.post('/staff', {
      fullName: 'Mireille Tshomba',
      kind: 'teacher',
      functionTitle: 'Titulaire 1re Primaire A',
      phone: '+243 812 450 701',
      email: 'mireille.tshomba@skyschoolar.test',
      hireDate: '2022-09-01',
    })
    created.assertStatus(200)
    assert.equal(created.body().status, 'active')
    assert.deepEqual(created.body().assignments, [])

    const assignment = await api.post(`/staff/${created.body().id}/assignments`, {
      label: 'Français',
      scope: '1re Primaire A',
      startDate: '2025-09-01',
    })
    assignment.assertStatus(200)

    const list = await api.get('/staff')
    list.assertStatus(200)
    const member = list.body().find((item: any) => item.id === created.body().id)
    assert.lengthOf(member.assignments, 1)
    assert.equal(member.assignments[0].label, 'Français')
  })

  test('links a staff member to a real user account in the same school', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const invitation = await rbac.inviteUser(school.id, {
      email: `teacher-${randomUUID()}@schoolar.test`,
    })
    const accepted = await rbac.acceptInvitation({
      token: invitation.invitationToken,
      password: 'AcceptedPassword123!',
    })

    const created = await api.post('/staff', {
      fullName: 'Linked Teacher',
      kind: 'teacher',
      functionTitle: 'Titulaire',
      hireDate: '2022-09-01',
      userId: accepted.user?.id,
    })

    created.assertStatus(200)
    assert.equal(created.body().userId, accepted.user?.id)
  })

  test('filters the directory on the server', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    await api.post('/staff', {
      fullName: 'Mireille Teacher',
      kind: 'teacher',
      functionTitle: 'Titulaire',
      hireDate: '2022-09-01',
    })
    await api.post('/staff', {
      fullName: 'Mireille Cashier',
      kind: 'finance',
      functionTitle: 'Caissière',
      hireDate: '2022-09-01',
    })

    const response = await api.get('/staff?kind=teacher&search=mireille')
    response.assertStatus(200)
    assert.lengthOf(response.body(), 1)
    assert.equal(response.body()[0].fullName, 'Mireille Teacher')
  })

  test('refuses to link a user who has no membership in this school', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const otherSchool = await makeSchoolWithOwner('School B')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const response = await api.post('/staff', {
      fullName: 'Ghost Teacher',
      kind: 'teacher',
      functionTitle: 'Titulaire',
      hireDate: '2022-09-01',
      userId: otherSchool.user.id,
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'STAFF_USER_NOT_IN_SCHOOL')
  })

  test('refuses to link the same user to two staff members', async ({ client, assert }) => {
    const { email, school, user } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const first = await api.post('/staff', {
      fullName: 'Owner as staff',
      kind: 'administrative',
      functionTitle: 'Direction',
      hireDate: '2022-09-01',
      userId: user.id,
    })
    first.assertStatus(200)

    const second = await api.post('/staff', {
      fullName: 'Duplicate link',
      kind: 'administrative',
      functionTitle: 'Direction adjointe',
      hireDate: '2022-09-01',
      userId: user.id,
    })

    second.assertStatus(409)
    assert.equal(second.body().code, 'STAFF_USER_ALREADY_LINKED')
  })

  test('never leaks a staff member from another school', async ({ client, assert }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)
    const created = await authed(client, cookieA, schoolA.school.id).post('/staff', {
      fullName: 'Staff A',
      kind: 'teacher',
      functionTitle: 'Titulaire',
      hireDate: '2022-09-01',
    })

    const cookieB = await loginAs(client, schoolB.email)
    const response = await authed(client, cookieB, schoolB.school.id).patch(
      `/staff/${created.body().id}`,
      {
        status: 'inactive',
      },
    )

    response.assertStatus(404)
    assert.equal(response.body().code, 'STAFF_MEMBER_NOT_FOUND')
  })

  test('refuses a member without staff.read', async ({ client, assert }) => {
    const { school } = await makeSchoolWithOwner('School A')
    const role = await rbac.createRole(school.id, { name: 'Viewer', key: `viewer-${randomUUID()}` })
    const memberEmail = `member-${randomUUID()}@schoolar.test`
    const invitation = await rbac.inviteUser(school.id, { email: memberEmail, roleId: role.id })
    await rbac.acceptInvitation({ token: invitation.invitationToken, password })

    const cookie = await loginAs(client, memberEmail)
    const response = await authed(client, cookie, school.id).get('/staff')

    response.assertStatus(403)
    assert.equal(response.body().code, 'RBAC_PERMISSION_MISSING')
  })

  test('rejects a malformed payload with a validation code', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const response = await api.post('/staff', {
      fullName: 'X',
      kind: 'not-a-kind',
      functionTitle: '',
      hireDate: '2022-09-01',
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'VALIDATION_FAILED')
  })
})
