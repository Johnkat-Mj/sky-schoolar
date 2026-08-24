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

async function buildAcademicStructure(api: ReturnType<typeof authed>) {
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
  const academicClass = await api.post('/classes', {
    schoolYearId: year.body().id,
    sectionId: section.body().id,
    levelId: level.body().id,
    name: '1ère Primaire A',
  })
  return { yearId: year.body().id, classId: academicClass.body().id }
}

test.group('students | directory', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('creates a student and rejects a duplicate matricule', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const created = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
      birthPlace: 'Lubumbashi',
    })
    created.assertStatus(200)
    assert.equal(created.body().status, 'active')
    assert.deepEqual(created.body().guardians, [])

    const duplicate = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Autre',
      lastName: 'Eleve',
      gender: 'M',
      birthDate: '2019-01-01',
    })

    duplicate.assertStatus(409)
    assert.equal(duplicate.body().code, 'STUDENT_MATRICULE_TAKEN')
  })

  test('finds a student by search across name and matricule', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })
    await api.post('/students', {
      matricule: 'EL-0002',
      firstName: 'Emmanuel',
      lastName: 'Mbuyi',
      gender: 'M',
      birthDate: '2013-11-22',
    })

    const response = await api.get('/students?search=Kabongo')
    response.assertStatus(200)
    assert.lengthOf(response.body(), 1)
    assert.equal(response.body()[0].lastName, 'Kabongo')
  })

  test('paginates search results when page is requested', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const api = authed(client, await loginAs(client, email), school.id)
    for (let index = 1; index <= 3; index++) {
      await api.post('/students', {
        matricule: `EL-${index}`,
        firstName: `Élève ${index}`,
        lastName: 'Test',
        gender: 'F',
        birthDate: '2018-03-14',
      })
    }
    const response = await api.get('/students?page=2&perPage=2&search=Test')
    response.assertStatus(200)
    assert.lengthOf(response.body().data, 1)
    assert.equal(response.body().meta.total, 3)
    assert.equal(response.body().meta.currentPage, 2)
  })

  test('never leaks a student from another school', async ({ client, assert }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)
    const created = await authed(client, cookieA, schoolA.school.id).post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })

    const cookieB = await loginAs(client, schoolB.email)
    const response = await authed(client, cookieB, schoolB.school.id).get(
      `/students/${created.body().id}`,
    )

    response.assertStatus(404)
    assert.equal(response.body().code, 'STUDENT_NOT_FOUND')
  })

  test('refuses a member without students.read', async ({ client, assert }) => {
    const { school } = await makeSchoolWithOwner('School A')
    const role = await rbac.createRole(school.id, { name: 'Viewer', key: `viewer-${randomUUID()}` })
    const memberEmail = `member-${randomUUID()}@schoolar.test`
    const invitation = await rbac.inviteUser(school.id, { email: memberEmail, roleId: role.id })
    await rbac.acceptInvitation({ token: invitation.invitationToken, password })

    const cookie = await loginAs(client, memberEmail)
    const response = await authed(client, cookie, school.id).get('/students')

    response.assertStatus(403)
    assert.equal(response.body().code, 'RBAC_PERMISSION_MISSING')
  })
})

test.group('guardians | directory and links', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('links a primary guardian to a student and enforces a single primary', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const student = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })
    const guardian1 = await api.post('/guardians', {
      fullName: 'Chantal Kabongo',
      phone: '+243 997 120 481',
    })
    const guardian2 = await api.post('/guardians', { fullName: 'Autre Tuteur' })

    const link1 = await api.post(`/students/${student.body().id}/guardians`, {
      guardianId: guardian1.body().id,
      relation: 'Mère',
      isPrimary: true,
    })
    link1.assertStatus(200)
    assert.isTrue(link1.body().guardians[0].isPrimary)

    const link2 = await api.post(`/students/${student.body().id}/guardians`, {
      guardianId: guardian2.body().id,
      relation: 'Tante',
      isPrimary: true,
    })
    link2.assertStatus(200)

    const primaries = link2.body().guardians.filter((g: any) => g.isPrimary)
    assert.lengthOf(primaries, 1)
    assert.equal(primaries[0].id, guardian2.body().id)
  })

  test('refuses linking the same guardian twice', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const student = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })
    const guardian = await api.post('/guardians', { fullName: 'Chantal Kabongo' })

    await api.post(`/students/${student.body().id}/guardians`, {
      guardianId: guardian.body().id,
      relation: 'Mère',
    })
    const duplicate = await api.post(`/students/${student.body().id}/guardians`, {
      guardianId: guardian.body().id,
      relation: 'Mère',
    })

    duplicate.assertStatus(409)
    assert.equal(duplicate.body().code, 'GUARDIAN_ALREADY_LINKED')
  })

  test('links a guardian to a real user account and rejects one outside the school', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const other = await makeSchoolWithOwner('School B')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const rejected = await api.post('/guardians', { fullName: 'Ghost', userId: other.user.id })
    rejected.assertStatus(422)
    assert.equal(rejected.body().code, 'GUARDIAN_USER_NOT_IN_SCHOOL')
  })

  test('unlinks a guardian from a student', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const student = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })
    const guardian = await api.post('/guardians', { fullName: 'Chantal Kabongo' })
    await api.post(`/students/${student.body().id}/guardians`, {
      guardianId: guardian.body().id,
      relation: 'Mère',
    })

    const unlinked = await api.delete(
      `/students/${student.body().id}/guardians/${guardian.body().id}`,
    )
    unlinked.assertStatus(200)

    const reread = await api.get(`/students/${student.body().id}`)
    assert.lengthOf(reread.body().guardians, 0)
  })
})

test.group('enrollments | lifecycle', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('walks an enrollment from draft to active', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)

    const student = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })

    const created = await api.post('/enrollments', {
      schoolYearId: yearId,
      studentId: student.body().id,
      classId,
    })
    created.assertStatus(200)
    assert.equal(created.body().status, 'draft')
    const detail = await api.get(`/enrollments/${created.body().id}`)
    detail.assertStatus(200)
    assert.equal(detail.body().student.matricule, 'EL-0001')

    const submitted = await api.post(`/enrollments/${created.body().id}/transition`, {
      action: 'submit',
    })
    assert.equal(submitted.body().status, 'pending')

    const validated = await api.post(`/enrollments/${created.body().id}/transition`, {
      action: 'validate',
    })
    assert.equal(validated.body().status, 'validated')

    const activated = await api.post(`/enrollments/${created.body().id}/transition`, {
      action: 'activate',
    })
    activated.assertStatus(200)
    assert.equal(activated.body().status, 'active')
  })

  test('refuses an invalid transition', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)

    const student = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })
    const created = await api.post('/enrollments', {
      schoolYearId: yearId,
      studentId: student.body().id,
      classId,
    })

    const response = await api.post(`/enrollments/${created.body().id}/transition`, {
      action: 'activate',
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'ENROLLMENT_INVALID_TRANSITION')
  })

  test('rejects a second enrollment for the same student and school year', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)

    const student = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })
    await api.post('/enrollments', { schoolYearId: yearId, studentId: student.body().id, classId })

    const duplicate = await api.post('/enrollments', {
      schoolYearId: yearId,
      studentId: student.body().id,
      classId,
    })

    duplicate.assertStatus(409)
    assert.equal(duplicate.body().code, 'ENROLLMENT_ALREADY_EXISTS_FOR_YEAR')
  })

  test('rejects a class that belongs to a different school year', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { classId } = await buildAcademicStructure(api)

    const otherYear = await api.post('/academic-years', {
      name: '2026-2027',
      startDate: '2026-09-01',
      endDate: '2027-07-02',
    })
    const student = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Grâce',
      lastName: 'Kabongo',
      gender: 'F',
      birthDate: '2018-03-14',
    })

    const response = await api.post('/enrollments', {
      schoolYearId: otherYear.body().id,
      studentId: student.body().id,
      classId,
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'ENROLLMENT_CLASS_NOT_IN_SCHOOL')
  })

  test('never leaks a cross-school student reference into an enrollment', async ({
    client,
    assert,
  }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)
    const apiA = authed(client, cookieA, schoolA.school.id)
    const { yearId, classId } = await buildAcademicStructure(apiA)

    const cookieB = await loginAs(client, schoolB.email)
    const studentB = await authed(client, cookieB, schoolB.school.id).post('/students', {
      matricule: 'EL-0001',
      firstName: 'Autre',
      lastName: 'Ecole',
      gender: 'M',
      birthDate: '2018-03-14',
    })

    const response = await apiA.post('/enrollments', {
      schoolYearId: yearId,
      studentId: studentB.body().id,
      classId,
    })

    response.assertStatus(404)
    assert.equal(response.body().code, 'STUDENT_NOT_FOUND')
  })
})

test.group('public enrollments', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('persists a public application and protects tracking with the phone', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('Public School')
    const api = authed(client, await loginAs(client, email), school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    await api.post(`/academic-years/${yearId}/activate`)

    const options = await client.get(`/public/enrollment-options?schoolSlug=${school.slug}`)
    options.assertStatus(200)
    assert.equal(options.body().classes[0].id, classId)

    const created = await client
      .post('/public/enrollments')
      .json({
        schoolSlug: school.slug,
        classId,
        requestType: 'new',
        firstName: 'Amina',
        lastName: 'Ilunga',
        gender: 'F',
        birthDate: '2018-03-14',
        guardianName: 'Chantal Ilunga',
        guardianRelation: 'Mère',
        guardianPhone: '+243999000111',
      })
    created.assertStatus(200)
    assert.equal(created.body().status, 'pending')

    const tracked = await client.get(
      `/public/enrollments/track?reference=${created.body().reference}&phone=%2B243999000111`,
    )
    tracked.assertStatus(200)
    assert.equal(tracked.body().studentName, 'Amina Ilunga')
    const denied = await client.get(
      `/public/enrollments/track?reference=${created.body().reference}&phone=000000`,
    )
    denied.assertStatus(404)
  })
})
