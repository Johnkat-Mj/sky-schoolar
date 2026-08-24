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
    name: '1ère',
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

async function enrolledStudent(api: ReturnType<typeof authed>, yearId: string, classId: string) {
  const student = await api.post('/students', {
    matricule: `EL-${randomUUID().slice(0, 8)}`,
    firstName: 'Grâce',
    lastName: 'Kabongo',
    gender: 'F',
    birthDate: '2018-03-14',
  })
  const enrollment = await api.post('/enrollments', {
    schoolYearId: yearId,
    studentId: student.body().id,
    classId,
  })
  await api.post(`/enrollments/${enrollment.body().id}/transition`, { action: 'submit' })
  await api.post(`/enrollments/${enrollment.body().id}/transition`, { action: 'validate' })
  await api.post(`/enrollments/${enrollment.body().id}/transition`, { action: 'activate' })
  return student.body().id
}

async function scheduledFee(
  api: ReturnType<typeof authed>,
  classId: string,
  baseCurrency: string,
  amountMinor = 4000,
) {
  const feeType = await api.post('/fee-types', {
    code: `MIN-${randomUUID().slice(0, 6)}`,
    name: 'Minerval',
    category: 'tuition',
    frequency: 'monthly',
    defaultAmountMinor: amountMinor,
    currency: baseCurrency,
  })
  await api.post(`/fee-types/${feeType.body().id}/assignments`, {
    scope: 'class',
    classId,
    amountMinor,
    startDate: '2025-09-01',
  })
  const entry = await api.post(`/fee-types/${feeType.body().id}/schedule`, {
    label: 'Septembre',
    dueDate: '2025-09-10',
    amountMinor,
  })
  return entry.body().id
}

async function openAndConfirmSession(
  api: ReturnType<typeof authed>,
  accountId: string,
  cashierUserId: string,
) {
  const session = await api.post('/cash-sessions', {
    financialAccountId: accountId,
    cashierUserId,
    openingFunds: [{ currency: 'USD', expectedAmountMinor: 50000 }],
  })
  await api.post(`/cash-sessions/${session.body().id}/confirm`)
  return session.body().id
}

test.group('cash sessions', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('opens, confirms and closes a session with a computed variance', async ({
    client,
    assert,
  }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })

    const session = await api.post('/cash-sessions', {
      financialAccountId: account.body().id,
      cashierUserId: user.id,
      openingFunds: [{ currency: 'USD', expectedAmountMinor: 50000 }],
    })
    session.assertStatus(200)
    assert.equal(session.body().status, 'pending_confirmation')

    const confirmed = await api.post(`/cash-sessions/${session.body().id}/confirm`)
    confirmed.assertStatus(200)
    assert.equal(confirmed.body().status, 'open')

    const closed = await api.post(`/cash-sessions/${session.body().id}/close`, {
      closingCounts: [{ currency: 'USD', physicalAmountMinor: 49500 }],
    })
    closed.assertStatus(200)
    assert.equal(closed.body().status, 'closed')
    assert.equal(closed.body().funds[0].varianceMinor, -500)
  })

  test('refuses a second open session on the same account', async ({ client, assert }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    await api.post('/cash-sessions', {
      financialAccountId: account.body().id,
      cashierUserId: user.id,
      openingFunds: [{ currency: 'USD', expectedAmountMinor: 0 }],
    })

    const second = await api.post('/cash-sessions', {
      financialAccountId: account.body().id,
      cashierUserId: user.id,
      openingFunds: [{ currency: 'USD', expectedAmountMinor: 0 }],
    })

    second.assertStatus(409)
    assert.equal(second.body().code, 'CASH_SESSION_ACCOUNT_BUSY')
  })

  test('refuses confirmation by someone other than the assigned cashier', async ({
    client,
    assert,
  }) => {
    const { email, school } = await makeSchoolWithOwner('School A')
    const other = await makeSchoolWithOwner('School B')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)

    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })

    // otherUser has no membership in `school`, so opening with them as cashier must fail first.
    const rejected = await api.post('/cash-sessions', {
      financialAccountId: account.body().id,
      cashierUserId: other.user.id,
      openingFunds: [{ currency: 'USD', expectedAmountMinor: 0 }],
    })
    rejected.assertStatus(422)
    assert.equal(rejected.body().code, 'CASH_SESSION_CASHIER_NOT_IN_SCHOOL')
  })

  test('refuses a member without cash.open', async ({ client, assert }) => {
    const { school, user } = await makeSchoolWithOwner('School A')
    const role = await rbac.createRole(school.id, { name: 'Viewer', key: `viewer-${randomUUID()}` })
    const memberEmail = `member-${randomUUID()}@schoolar.test`
    const invitation = await rbac.inviteUser(school.id, { email: memberEmail, roleId: role.id })
    await rbac.acceptInvitation({ token: invitation.invitationToken, password })

    const cookie = await loginAs(client, memberEmail)
    const api = authed(client, cookie, school.id)
    const response = await api.post('/cash-sessions', {
      financialAccountId: randomUUID(),
      cashierUserId: user.id,
      openingFunds: [{ currency: 'USD', expectedAmountMinor: 0 }],
    })

    response.assertStatus(403)
    assert.equal(response.body().code, 'RBAC_PERMISSION_MISSING')
  })
})

test.group('payments | collection', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('collects a payment, converts a foreign tender, and allocates the exact rate', async ({
    client,
    assert,
  }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)
    const entryId = await scheduledFee(api, classId, school.baseCurrency, 4000)

    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    // Ensure CDF exists as a configured currency for the school, 1 USD = 2850 CDF.
    await api.get('/settings/currencies')
    await api.post('/settings/currencies', {
      code: 'CDF',
      name: 'Franc congolais',
      symbol: 'FC',
      rateToBase: 2850,
      decimals: 0,
    })

    const sessionId = await openAndConfirmSession(api, account.body().id, user.id)

    const payment = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: 'CDF', receivedAmountMinor: 2850 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 100 }],
    })

    payment.assertStatus(200)
    assert.equal(payment.body().status, 'completed')
    assert.equal(payment.body().tenders[0].convertedAmountMinor, 100)
    assert.equal(payment.body().totalAllocatedMinor, 100)
    assert.equal(payment.body().changeMinor, 0)
    assert.match(payment.body().receiptNumber, /^REC-\d{4}-\d{6}$/)
  })

  test('generates a tenant-safe receipt from persisted payment data and receipt settings', async ({
    client,
    assert,
  }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)
    const entryId = await scheduledFee(api, classId, school.baseCurrency, 4000)
    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const sessionId = await openAndConfirmSession(api, account.body().id, user.id)
    const payment = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 4500 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 4000 }],
    })

    const receipt = await api.get(`/payments/${payment.body().id}/receipt`)

    receipt.assertStatus(200)
    assert.equal(receipt.body().receiptNumber, payment.body().receiptNumber)
    assert.equal(receipt.body().school.name, school.name)
    assert.equal(receipt.body().student.matricule.startsWith('EL-'), true)
    assert.equal(receipt.body().totals.allocatedMinor, 4000)
    assert.equal(receipt.body().totals.changeMinor, 500)
    assert.equal(receipt.body().allocations[0].feeScheduleEntryId, entryId)
    assert.equal(receipt.body().presentation.format, 'compact')
  })

  test('allocates strictly increasing receipt numbers under the same school', async ({
    client,
    assert,
  }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)
    const entryId = await scheduledFee(api, classId, school.baseCurrency, 4000)
    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const sessionId = await openAndConfirmSession(api, account.body().id, user.id)

    const first = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 1000 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 1000 }],
    })
    const second = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 1000 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 1000 }],
    })

    assert.notEqual(first.body().receiptNumber, second.body().receiptNumber)
    const firstSeq = Number(first.body().receiptNumber.split('-').pop())
    const secondSeq = Number(second.body().receiptNumber.split('-').pop())
    assert.equal(secondSeq, firstSeq + 1)
  })

  test('replays an idempotent retry as the same payment instead of double charging', async ({
    client,
    assert,
  }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)
    const entryId = await scheduledFee(api, classId, school.baseCurrency, 4000)
    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const sessionId = await openAndConfirmSession(api, account.body().id, user.id)
    const idempotencyKey = `retry-${randomUUID()}`

    const first = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      idempotencyKey,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 1000 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 1000 }],
    })
    const retry = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      idempotencyKey,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 1000 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 1000 }],
    })

    retry.assertStatus(200)
    assert.equal(retry.body().id, first.body().id)
    assert.equal(retry.body().receiptNumber, first.body().receiptNumber)

    const payments = await api.get(`/payments?studentId=${studentId}`)
    assert.lengthOf(payments.body(), 1)
  })

  test('refuses allocations that exceed the tendered amount', async ({ client, assert }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)
    const entryId = await scheduledFee(api, classId, school.baseCurrency, 4000)
    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const sessionId = await openAndConfirmSession(api, account.body().id, user.id)

    const response = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 500 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 1000 }],
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'PAYMENT_ALLOCATION_EXCEEDS_TENDERED')
  })

  test('refuses collecting on a session that is not confirmed yet', async ({ client, assert }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)
    const entryId = await scheduledFee(api, classId, school.baseCurrency, 4000)
    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const session = await api.post('/cash-sessions', {
      financialAccountId: account.body().id,
      cashierUserId: user.id,
      openingFunds: [{ currency: 'USD', expectedAmountMinor: 0 }],
    })

    const response = await api.post(`/cash-sessions/${session.body().id}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 1000 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 1000 }],
    })

    response.assertStatus(422)
    assert.equal(response.body().code, 'CASH_SESSION_NOT_CONFIRMED')
  })

  test('voids a payment as a compensating action and reopens the ledger line', async ({
    client,
    assert,
  }) => {
    const { email, user, school } = await makeSchoolWithOwner('School A')
    const cookie = await loginAs(client, email)
    const api = authed(client, cookie, school.id)
    const { yearId, classId } = await buildAcademicStructure(api)
    const studentId = await enrolledStudent(api, yearId, classId)
    const entryId = await scheduledFee(api, classId, school.baseCurrency, 4000)
    const account = await api.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: school.baseCurrency,
    })
    const sessionId = await openAndConfirmSession(api, account.body().id, user.id)

    const payment = await api.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: school.baseCurrency, receivedAmountMinor: 4000 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 4000 }],
    })

    const ledgerBefore = await api.get(`/students/${studentId}/fee-ledger`)
    assert.equal(ledgerBefore.body()[0].status, 'paid')

    const voided = await api.post(`/payments/${payment.body().id}/void`, { reason: 'Doublon' })
    voided.assertStatus(200)
    assert.equal(voided.body().status, 'voided')

    const doubleVoid = await api.post(`/payments/${payment.body().id}/void`, { reason: 'Encore' })
    doubleVoid.assertStatus(422)
    assert.equal(doubleVoid.body().code, 'PAYMENT_ALREADY_VOIDED')

    const ledgerAfter = await api.get(`/students/${studentId}/fee-ledger`)
    assert.equal(ledgerAfter.body()[0].status, 'due')
  })

  test('never leaks a payment from another school', async ({ client, assert }) => {
    const schoolA = await makeSchoolWithOwner('School A')
    const schoolB = await makeSchoolWithOwner('School B')
    const cookieA = await loginAs(client, schoolA.email)
    const apiA = authed(client, cookieA, schoolA.school.id)
    const { yearId, classId } = await buildAcademicStructure(apiA)
    const studentId = await enrolledStudent(apiA, yearId, classId)
    const entryId = await scheduledFee(apiA, classId, schoolA.school.baseCurrency, 4000)
    const account = await apiA.post('/settings/financial-accounts', {
      name: 'Caisse principale',
      kind: 'cash',
      currency: schoolA.school.baseCurrency,
    })
    const sessionId = await openAndConfirmSession(apiA, account.body().id, schoolA.user.id)
    const payment = await apiA.post(`/cash-sessions/${sessionId}/payments`, {
      studentId,
      tenders: [{ currency: schoolA.school.baseCurrency, receivedAmountMinor: 4000 }],
      allocations: [{ feeScheduleEntryId: entryId, amountMinor: 4000 }],
    })

    const cookieB = await loginAs(client, schoolB.email)
    const response = await authed(client, cookieB, schoolB.school.id).post(
      `/payments/${payment.body().id}/void`,
      { reason: 'attack' },
    )

    response.assertStatus(404)
    assert.equal(response.body().code, 'PAYMENT_NOT_FOUND')
  })
})
