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
      client.post(url).header('Cookie', cookie).header('x-school-id', schoolId).json(body ?? {}),
    delete: (url: string) => client.delete(url).header('Cookie', cookie).header('x-school-id', schoolId),
  }
}

test.group('academics | school years', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('creates a school year and activates it exclusively', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const first = await api.post('/academic-years', {
      name: '2025-2026',
      startDate: '2025-09-01',
      endDate: '2026-07-02',
    })
    first.assertStatus(200)
    assert.equal(first.body().status, 'planned')

    const second = await api.post('/academic-years', {
      name: '2026-2027',
      startDate: '2026-09-01',
      endDate: '2027-07-02',
    })

    const activatedFirst = await api.post(`/academic-years/${first.body().id}/activate`)
    activatedFirst.assertStatus(200)
    assert.equal(activatedFirst.body().status, 'active')

    const activatedSecond = await api.post(`/academic-years/${second.body().id}/activate`)
    activatedSecond.assertStatus(200)
    assert.equal(activatedSecond.body().status, 'active')

    const list = await api.get('/academic-years')
    const previous = list.body().find((year: any) => year.id === first.body().id)
    assert.equal(previous.status, 'closed')
  })

  test('rejects an end date before the start date', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const response = await api.post('/academic-years', {
      name: '2025-2026',
      startDate: '2026-07-02',
      endDate: '2025-09-01',
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'ACADEMICS_SCHOOL_YEAR_INVALID_DATES')
  })

  test('rejects a duplicate school year name', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    await api.post('/academic-years', { name: '2025-2026', startDate: '2025-09-01', endDate: '2026-07-02' })
    const duplicate = await api.post('/academic-years', {
      name: '2025-2026',
      startDate: '2025-09-01',
      endDate: '2026-07-02',
    })

    duplicate.assertStatus(409)
    assert.equal(duplicate.body().code, 'ACADEMICS_SCHOOL_YEAR_NAME_TAKEN')
  })
})

test.group('academics | sections and levels', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('builds a section, a level chain and rejects a cross-school next level', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const other = await makeSchoolWithOwner('School B')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const primaire = await api.post('/sections', { name: 'Primaire', code: 'pri' })
    primaire.assertStatus(200)
    assert.equal(primaire.body().code, 'PRI')

    const level1 = await api.post('/levels', {
      sectionId: primaire.body().id,
      name: '1ère Primaire',
      displayOrder: 1,
    })
    level1.assertStatus(200)

    const level2 = await api.post('/levels', {
      sectionId: primaire.body().id,
      name: '2ème Primaire',
      displayOrder: 2,
      nextLevelId: level1.body().id,
    })
    level2.assertStatus(200)
    assert.equal(level2.body().nextLevelId, level1.body().id)

    const cookieOther = await loginAs(client, other.email)
    const apiOther = authed(client, cookieOther, other.school.id)
    const otherSection = await apiOther.post('/sections', { name: 'Primaire', code: 'pri' })
    const otherLevel = await apiOther.post('/levels', {
      sectionId: otherSection.body().id,
      name: '1ère Primaire',
      displayOrder: 1,
    })

    const rejected = await api.patch(`/levels/${level1.body().id}`, {
      nextLevelId: otherLevel.body().id,
    })
    rejected.assertStatus(422)
    assert.equal(rejected.body().code, 'ACADEMICS_NEXT_LEVEL_NOT_IN_SCHOOL')
  })

  test('refuses to delete a section that still has levels', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const section = await api.post('/sections', { name: 'Primaire', code: 'pri' })
    await api.post('/levels', { sectionId: section.body().id, name: '1ère', displayOrder: 1 })

    const response = await api.delete(`/sections/${section.body().id}`)

    response.assertStatus(422)
    assert.equal(response.body().code, 'ACADEMICS_SECTION_HAS_LEVELS')
  })

  test('refuses a section code already used in this school', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    await api.post('/sections', { name: 'Primaire', code: 'pri' })
    const duplicate = await api.post('/sections', { name: 'Primaire bis', code: 'pri' })

    duplicate.assertStatus(409)
    assert.equal(duplicate.body().code, 'ACADEMICS_SECTION_CODE_TAKEN')
  })
})

test.group('academics | classes', group => {
  group.each.setup(() => testUtils.db().truncate())

  async function buildStructure(api: ReturnType<typeof authed>) {
    const year = await api.post('/academic-years', {
      name: '2025-2026',
      startDate: '2025-09-01',
      endDate: '2026-07-02',
    })
    const section = await api.post('/sections', { name: 'Primaire', code: 'pri' })
    const level = await api.post('/levels', {
      sectionId: section.body().id,
      name: '1ère Primaire',
      displayOrder: 1,
    })
    return { yearId: year.body().id, sectionId: section.body().id, levelId: level.body().id }
  }

  test('creates a class scoped to a school year and rejects a mismatched section', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, sectionId, levelId } = await buildStructure(api)

    const created = await api.post('/classes', {
      schoolYearId: yearId,
      sectionId,
      levelId,
      name: '1ère Primaire A',
      capacity: 40,
    })
    created.assertStatus(200)
    assert.equal(created.body().name, '1ère Primaire A')

    const otherSection = await api.post('/sections', { name: 'Secondaire', code: 'sec' })
    const mismatched = await api.post('/classes', {
      schoolYearId: yearId,
      sectionId: otherSection.body().id,
      levelId,
      name: '1ère Primaire B',
    })

    mismatched.assertStatus(422)
    assert.equal(mismatched.body().code, 'ACADEMICS_LEVEL_NOT_IN_SECTION')
  })

  test('never leaks a class from another school as a valid reference', async ({ client, assert }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)
    const apiA = authed(client, cookieA, schoolA.school.id)
    const { yearId, sectionId, levelId } = await buildStructure(apiA)
    const classA = await apiA.post('/classes', { schoolYearId: yearId, sectionId, levelId, name: 'Class A' })

    const cookieB = await loginAs(client, schoolB.email)
    const apiB = authed(client, cookieB, schoolB.school.id)

    const response = await apiB.patch(`/classes/${classA.body().id}`, { name: 'Hijacked' })

    response.assertStatus(404)
    assert.equal(response.body().code, 'ACADEMICS_CLASS_NOT_FOUND')
  })

  test('refuses a member without academics.read', async ({ client, assert }) => {
    const { school } = await makeSchoolWithOwner('School A')
    const role = await rbac.createRole(school.id, { name: 'Viewer', key: `viewer-${randomUUID()}` })
    const memberEmail = `member-${randomUUID()}@schoolar.test`
    const invitation = await rbac.inviteUser(school.id, { email: memberEmail, roleId: role.id })
    await rbac.acceptInvitation({ token: invitation.invitationToken, password })

    const cookie = await loginAs(client, memberEmail)
    const api = authed(client, cookie, school.id)

    const response = await api.get('/classes')

    response.assertStatus(403)
    assert.equal(response.body().code, 'RBAC_PERMISSION_MISSING')
  })
})
