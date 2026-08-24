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

  return { email, user, school }
}

async function loginAs(client: any, email: string) {
  const login = await client.post('/login').json({ email, password })
  return sessionCookies(login)
}

function authed(client: any, cookie: string, schoolId: string) {
  return {
    get: (url: string) => client.get(url).header('Cookie', cookie).header('x-school-id', schoolId),
    post: (url: string, body?: Record<string, unknown>) =>
      client.post(url).header('Cookie', cookie).header('x-school-id', schoolId).json(body ?? {}),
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

async function openAndConfirmSession(api: ReturnType<typeof authed>, accountId: string, cashierUserId: string) {
  const session = await api.post('/cash-sessions', {
    financialAccountId: accountId,
    cashierUserId,
    openingFunds: [{ currency: 'USD', expectedAmountMinor: 0 }],
  })
  await api.post(`/cash-sessions/${session.body().id}/confirm`)
  return session.body().id
}

test.group('audit logs', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('lists mutations for the active school, filterable by entity type', async ({ client, assert }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    await api.post('/sections', { name: 'Primaire', code: 'pri' })

    const all = await api.get('/audit-logs')
    all.assertStatus(200)
    assert.isTrue(all.body().some((log: any) => log.action === 'academics.section.created'))
    assert.notInclude(JSON.stringify(all.body()), 'tokenHash')

    const filtered = await api.get('/audit-logs?entityType=section')
    assert.isTrue(filtered.body().every((log: any) => log.entityType === 'section'))
  })

  test('never leaks another school’s audit trail', async ({ client, assert }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)
    await authed(client, cookieA, schoolA.school.id).post('/sections', { name: 'Secret', code: 'sec' })

    const cookieB = await loginAs(client, schoolB.email)
    const response = await authed(client, cookieB, schoolB.school.id).get('/audit-logs')

    response.assertStatus(200)
    assert.isFalse(response.body().some((log: any) => log.action === 'academics.section.created'))
  })

  test('refuses a member without audit.read', async ({ client, assert }) => {
    const { school } = await makeSchoolWithOwner('School A')
    const role = await rbac.createRole(school.id, { name: 'Viewer', key: `viewer-${randomUUID()}` })
    const memberEmail = `member-${randomUUID()}@schoolar.test`
    const invitation = await rbac.inviteUser(school.id, { email: memberEmail, roleId: role.id })
    await rbac.acceptInvitation({ token: invitation.invitationToken, password })

    const cookie = await loginAs(client, memberEmail)
    const response = await authed(client, cookie, school.id).get('/audit-logs')

    response.assertStatus(403)
    assert.equal(response.body().code, 'RBAC_PERMISSION_MISSING')
  })
})

test.group('reports', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('overdue-fees lists only unpaid, past-due ledger lines for active students', async ({
    client,
    assert,
  }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)

    const feeType = await api.post('/fee-types', {
      code: 'MIN',
      name: 'Minerval',
      category: 'tuition',
      frequency: 'monthly',
      defaultAmountMinor: 4000,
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
      amountMinor: 4000,
    })
    await api.post(`/fee-types/${feeType.body().id}/schedule`, {
      label: 'Octobre',
      dueDate: futureDue,
      amountMinor: 4000,
    })

    const report = await api.get('/reports/overdue-fees')
    report.assertStatus(200)
    assert.lengthOf(report.body(), 1)
    assert.equal(report.body()[0].studentId, studentId)
    assert.equal(report.body()[0].label, 'Septembre')
    assert.equal(report.body()[0].status, 'due')

    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const sessionId = await openAndConfirmSession(api, account.body().id, user.id)
    const entries = await api.get(`/students/${studentId}/fee-ledger`)
    const pastEntry = entries.body().find((line: any) => line.label === 'Septembre')

    await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 4000 }],
      allocations: [{ feeScheduleEntryId: pastEntry.scheduleEntryId, amountMinor: 4000 }],
    })

    const reportAfterPayment = await api.get('/reports/overdue-fees')
    assert.lengthOf(reportAfterPayment.body(), 0)
  })

  test('collections-summary sums completed payments by fee type and ignores voided ones', async ({
    client,
    assert,
  }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)

    const feeType = await api.post('/fee-types', {
      code: 'MIN',
      name: 'Minerval',
      category: 'tuition',
      frequency: 'monthly',
      defaultAmountMinor: 4000,
      currency: school.baseCurrency,
    })
    await api.post(`/fee-types/${feeType.body().id}/assignments`, {
      scope: 'class',
      classId,
      amountMinor: 4000,
      startDate: '2025-09-01',
    })
    const entry = await api.post(`/fee-types/${feeType.body().id}/schedule`, {
      label: 'Septembre',
      dueDate: '2025-09-10',
      amountMinor: 4000,
    })

    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const sessionId = await openAndConfirmSession(api, account.body().id, user.id)

    await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 2500 }],
      allocations: [{ feeScheduleEntryId: entry.body().id, amountMinor: 2500 }],
    })
    const voided = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 1000 }],
      allocations: [{ feeScheduleEntryId: entry.body().id, amountMinor: 1000 }],
    })
    await api.post(`/payments/${voided.body().id}/void`, { reason: 'Erreur de saisie' })

    const summary = await api.get('/reports/collections-summary')
    summary.assertStatus(200)
    assert.lengthOf(summary.body(), 1)
    assert.equal(summary.body()[0].feeTypeId, feeType.body().id)
    assert.equal(summary.body()[0].collectedMinor, 2500)
    assert.equal(summary.body()[0].allocationsCount, 1)
  })

  test('refuses a member without reports.read', async ({ client, assert }) => {
    const { school } = await makeSchoolWithOwner('School A')
    const role = await rbac.createRole(school.id, { name: 'Viewer', key: `viewer-${randomUUID()}` })
    const memberEmail = `member-${randomUUID()}@schoolar.test`
    const invitation = await rbac.inviteUser(school.id, { email: memberEmail, roleId: role.id })
    await rbac.acceptInvitation({ token: invitation.invitationToken, password })

    const cookie = await loginAs(client, memberEmail)
    const response = await authed(client, cookie, school.id).get('/reports/overdue-fees')

    response.assertStatus(403)
    assert.equal(response.body().code, 'RBAC_PERMISSION_MISSING')
  })
})
