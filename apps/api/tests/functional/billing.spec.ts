import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'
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

async function buildAcademicStructure(api: ReturnType<typeof authed>) {
  const year = await api.post('/academic-years', {
    name: '2025-2026',
    startDate: '2025-09-01',
    endDate: '2026-07-02',
  })
  const section = await api.post('/sections', { name: 'Primaire', code: 'pri' })
  const level = await api.post('/levels', { sectionId: section.body().id, name: '1ère', displayOrder: 1 })
  const academicClass = await api.post('/classes', {
    schoolYearId: year.body().id,
    sectionId: section.body().id,
    levelId: level.body().id,
    name: '1ère Primaire A',
  })
  return { yearId: year.body().id, classId: academicClass.body().id }
}

async function enrolledStudent(api: ReturnType<typeof authed>, yearId: string, classId: string) {
  const student = await api.post('/students', {
    matricule: `EL-${randomUUID().slice(0, 8)}`,
    firstName: 'Grâce',
    lastName: 'Kabongo',
    gender: 'F',
    birthDate: '2018-03-14',
  })
  const enrollment = await api.post('/enrollments', { schoolYearId: yearId, studentId: student.body().id, classId })
  await api.post(`/enrollments/${enrollment.body().id}/transition`, { action: 'submit' })
  await api.post(`/enrollments/${enrollment.body().id}/transition`, { action: 'validate' })
  await api.post(`/enrollments/${enrollment.body().id}/transition`, { action: 'activate' })
  return student.body().id
}

test.group('billing | fee types and assignments', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('creates a fee type in the base currency and rejects an unknown one', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const created = await api.post('/fee-types', {
      code: 'min-prim',
      name: 'Minerval primaire',
      category: 'tuition',
      frequency: 'monthly',
      defaultAmountMinor: 4500,
      currency: school.baseCurrency,
    })
    created.assertStatus(200)
    assert.equal(created.body().code, 'MIN-PRIM')
    assert.equal(created.body().defaultAmountMinor, 4500)

    const rejected = await api.post('/fee-types', {
      code: 'eur-fee',
      name: 'Euro fee',
      category: 'service',
      frequency: 'once',
      defaultAmountMinor: 1000,
      currency: 'EUR',
    })
    rejected.assertStatus(422)
    assert.equal(rejected.body().code, 'FEE_TYPE_CURRENCY_UNKNOWN')
  })

  test('rejects a duplicate fee code and enforces one school-wide assignment per fee', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    await api.post('/fee-types', {
      code: 'ins',
      name: 'Inscription',
      category: 'enrollment',
      frequency: 'once',
      defaultAmountMinor: 7500,
      currency: school.baseCurrency,
    })
    const duplicate = await api.post('/fee-types', {
      code: 'ins',
      name: 'Inscription bis',
      category: 'enrollment',
      frequency: 'once',
      defaultAmountMinor: 7500,
      currency: school.baseCurrency,
    })
    duplicate.assertStatus(409)
    assert.equal(duplicate.body().code, 'FEE_TYPE_CODE_TAKEN')

    const feeType = await api.post('/fee-types', {
      code: 'exam',
      name: 'Examens',
      category: 'academic',
      frequency: 'quarterly',
      defaultAmountMinor: 2500,
      currency: school.baseCurrency,
    })
    await api.post(`/fee-types/${feeType.body().id}/assignments`, {
      scope: 'school',
      amountMinor: 2500,
      startDate: '2025-09-01',
    })
    const secondSchoolWide = await api.post(`/fee-types/${feeType.body().id}/assignments`, {
      scope: 'school',
      amountMinor: 2500,
      startDate: '2025-09-01',
    })
    secondSchoolWide.assertStatus(409)
    assert.equal(secondSchoolWide.body().code, 'FEE_ASSIGNMENT_ALREADY_EXISTS')
  })

  test('rejects a class assignment without a classId', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const feeType = await api.post('/fee-types', {
      code: 'min',
      name: 'Minerval',
      category: 'tuition',
      frequency: 'monthly',
      defaultAmountMinor: 4500,
      currency: school.baseCurrency,
    })

    const response = await api.post(`/fee-types/${feeType.body().id}/assignments`, {
      scope: 'class',
      amountMinor: 4500,
      startDate: '2025-09-01',
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'FEE_ASSIGNMENT_SCOPE_MISMATCH')
  })
})

test.group('billing | student ledger', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('computes a ledger from class assignment, schedule and no discount', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)

    const feeType = await api.post('/fee-types', {
      code: 'min-prim',
      name: 'Minerval primaire',
      category: 'tuition',
      frequency: 'monthly',
      defaultAmountMinor: 4500,
      currency: school.baseCurrency,
    })
    await api.post(`/fee-types/${feeType.body().id}/assignments`, {
      scope: 'class',
      classId,
      amountMinor: 4000,
      startDate: '2025-09-01',
    })
    const pastDue = DateTime.utc().minus({ days: 5 }).toISODate()
    const futureDue = DateTime.utc().plus({ days: 30 }).toISODate()
    await api.post(`/fee-types/${feeType.body().id}/schedule`, {
      label: 'Septembre',
      dueDate: pastDue,
      amountMinor: 4500,
    })
    await api.post(`/fee-types/${feeType.body().id}/schedule`, {
      label: 'Octobre',
      dueDate: futureDue,
      amountMinor: 4500,
    })

    const ledger = await api.get(`/students/${studentId}/fee-ledger`)
    ledger.assertStatus(200)
    assert.lengthOf(ledger.body(), 2)

    const septEntry = ledger.body().find((line: any) => line.label === 'Septembre')
    assert.equal(septEntry.dueAmountMinor, 4000)
    assert.equal(septEntry.status, 'due')

    const octEntry = ledger.body().find((line: any) => line.label === 'Octobre')
    assert.equal(octEntry.status, 'payable')
  })

  test('waives a ledger line fully covered by a percentage discount', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)

    const feeType = await api.post('/fee-types', {
      code: 'min',
      name: 'Minerval',
      category: 'tuition',
      frequency: 'monthly',
      defaultAmountMinor: 4500,
      currency: school.baseCurrency,
    })
    await api.post(`/fee-types/${feeType.body().id}/assignments`, {
      scope: 'class',
      classId,
      amountMinor: 4500,
      startDate: '2025-09-01',
    })
    await api.post(`/fee-types/${feeType.body().id}/schedule`, {
      label: 'Septembre',
      dueDate: DateTime.utc().toISODate(),
      amountMinor: 4500,
    })
    const discount = await api.post(`/fee-types/${feeType.body().id}/discounts`, {
      name: 'Bourse mérite',
      kind: 'percentage',
      value: 100,
    })
    const granted = await api.post(`/fee-discounts/${discount.body().id}/grant`, { studentId })
    granted.assertStatus(200)

    const ledger = await api.get(`/students/${studentId}/fee-ledger`)
    assert.equal(ledger.body()[0].status, 'waived')
    assert.equal(ledger.body()[0].netDueAmountMinor, 0)
  })

  test('refuses granting the same discount twice', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)

    const feeType = await api.post('/fee-types', {
      code: 'min',
      name: 'Minerval',
      category: 'tuition',
      frequency: 'monthly',
      defaultAmountMinor: 4500,
      currency: school.baseCurrency,
    })
    const discount = await api.post(`/fee-types/${feeType.body().id}/discounts`, {
      name: 'Famille nombreuse',
      kind: 'percentage',
      value: 10,
    })
    await api.post(`/fee-discounts/${discount.body().id}/grant`, { studentId })
    const duplicate = await api.post(`/fee-discounts/${discount.body().id}/grant`, { studentId })

    duplicate.assertStatus(409)
    assert.equal(duplicate.body().code, 'FEE_DISCOUNT_ALREADY_GRANTED')
  })

  test('returns an empty ledger for a student with no active enrollment', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const student = await api.post('/students', {
      matricule: 'EL-0001',
      firstName: 'Sans',
      lastName: 'Classe',
      gender: 'M',
      birthDate: '2018-03-14',
    })

    const ledger = await api.get(`/students/${student.body().id}/fee-ledger`)
    ledger.assertStatus(200)
    assert.deepEqual(ledger.body(), [])
  })

  test('never leaks a fee type from another school', async ({ client, assert }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)
    const feeType = await authed(client, cookieA, schoolA.school.id).post('/fee-types', {
      code: 'min',
      name: 'Minerval',
      category: 'tuition',
      frequency: 'monthly',
      defaultAmountMinor: 4500,
      currency: schoolA.school.baseCurrency,
    })

    const cookieB = await loginAs(client, schoolB.email)
    const response = await authed(client, cookieB, schoolB.school.id).patch(`/fee-types/${feeType.body().id}`, {
      name: 'Hijacked',
    })

    response.assertStatus(404)
    assert.equal(response.body().code, 'FEE_TYPE_NOT_FOUND')
  })

  test('refuses a member without finance.read', async ({ client, assert }) => {
    const { school } = await makeSchoolWithOwner('School A')
    const role = await rbac.createRole(school.id, { name: 'Viewer', key: `viewer-${randomUUID()}` })
    const memberEmail = `member-${randomUUID()}@schoolar.test`
    const invitation = await rbac.inviteUser(school.id, { email: memberEmail, roleId: role.id })
    await rbac.acceptInvitation({ token: invitation.invitationToken, password })

    const cookie = await loginAs(client, memberEmail)
    const response = await authed(client, cookie, school.id).get('/fee-types')

    response.assertStatus(403)
    assert.equal(response.body().code, 'RBAC_PERMISSION_MISSING')
  })
})
