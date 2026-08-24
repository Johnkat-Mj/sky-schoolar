import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import ApiException from '#core/exceptions/api_exception'
import type { ApiErrorCode } from '#core/exceptions/error_codes'
import User from '#identity/models/user'
import Role from '#identity/models/role'
import Permission from '#identity/models/permission'
import MembershipInvitation from '#identity/models/membership_invitation'
import RbacService from '#identity/services/rbac_service'
import Membership from '#app/tenancy/models/membership'
import AuditLog from '#app/audit/models/audit_log'
import Section from '#app/academics/models/section'
import Level from '#app/academics/models/level'
import SchoolYear from '#app/academics/models/school_year'
import AcademicClass from '#app/academics/models/academic_class'

/**
 * These specs deliberately avoid `wrapInGlobalTransaction`: the service opens
 * its own transactions and reads rows back straight after writing them. Under a
 * global transaction every query shares one connection, which hides the
 * visibility bugs this suite is meant to catch.
 */
const rbac = new RbacService()

async function makeSchool(name: string) {
  const user = await User.create({
    fullName: `${name} owner`,
    email: `owner-${randomUUID()}@schoolar.test`,
    password: 'Password123!',
  })
  const { school, role } = await rbac.createSchoolForOwner(user, {
    name,
    slug: `school-${randomUUID()}`,
  })

  return { user, school, ownerRole: role }
}

async function makeSection(schoolId: string) {
  const section = new Section()
  section.merge({
    schoolId,
    name: 'Primaire',
    code: `sec-${randomUUID()}`,
    status: 'active',
  })
  await section.save()
  return section
}

async function makeClass(schoolId: string) {
  const section = await makeSection(schoolId)
  const year = new SchoolYear()
  year.merge({
    schoolId,
    name: `Year ${randomUUID()}`,
    startDate: DateTime.utc().startOf('year'),
    endDate: DateTime.utc().endOf('year'),
    status: 'planned',
    financeLocked: false,
  })
  await year.save()
  const level = new Level()
  level.merge({
    schoolId,
    sectionId: section.id,
    name: '1ère',
    displayOrder: 1,
    usesOptions: false,
  })
  await level.save()
  const academicClass = new AcademicClass()
  academicClass.merge({
    schoolId,
    schoolYearId: year.id,
    sectionId: section.id,
    levelId: level.id,
    name: `Class ${randomUUID()}`,
    status: 'active',
  })
  await academicClass.save()
  return { section, academicClass }
}

async function expectApiError(code: ApiErrorCode, status: number, action: () => Promise<unknown>) {
  try {
    await action()
  } catch (error) {
    if (!(error instanceof ApiException)) throw error
    return { code: error.code, status: error.status, details: error.details }
  }

  throw new Error(`Expected the action to fail with "${code}" (${status}).`)
}

test.group('rbac service | tenant isolation', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('refuses to attach a role owned by another school on invite', async ({ assert }) => {
    const attacker = await makeSchool('School A')
    const victim = await makeSchool('School B')

    const failure = await expectApiError('RBAC_ROLE_NOT_FOUND', 404, () =>
      rbac.inviteUser(attacker.school.id, {
        email: `invitee-${randomUUID()}@schoolar.test`,
        roleId: victim.ownerRole.id,
      }),
    )

    assert.equal(failure.code, 'RBAC_ROLE_NOT_FOUND')
    assert.equal(failure.status, 404)

    const leaked = await Role.query().where('schoolId', attacker.school.id).where('id', victim.ownerRole.id)
    assert.lengthOf(leaked, 0)
  })

  test('refuses to attach a role owned by another school on update', async ({ assert }) => {
    const attacker = await makeSchool('School A')
    const victim = await makeSchool('School B')

    const { membership } = await rbac.inviteUser(attacker.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    })

    const failure = await expectApiError('RBAC_ROLE_NOT_FOUND', 404, () =>
      rbac.updateMembership(attacker.school.id, membership.id, { roleId: victim.ownerRole.id }),
    )

    assert.equal(failure.code, 'RBAC_ROLE_NOT_FOUND')
  })

  test('accepts a role owned by the active school', async ({ assert }) => {
    const school = await makeSchool('School A')

    const { membership } = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
      roleId: school.ownerRole.id,
    })

    assert.equal(membership.role?.id, school.ownerRole.id)
  })

  test('reports a membership from another school as missing', async ({ assert }) => {
    const attacker = await makeSchool('School A')
    const victim = await makeSchool('School B')

    const { membership: victimMembership } = await rbac.inviteUser(victim.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    })

    const failure = await expectApiError('RBAC_MEMBERSHIP_NOT_FOUND', 404, () =>
      rbac.updateMembership(attacker.school.id, victimMembership.id, { status: 'disabled' }),
    )

    assert.equal(failure.code, 'RBAC_MEMBERSHIP_NOT_FOUND')
    assert.equal(failure.status, 404)
  })

  test('reports a role from another school as missing on delete', async ({ assert }) => {
    const attacker = await makeSchool('School A')
    const victim = await makeSchool('School B')

    const failure = await expectApiError('RBAC_ROLE_NOT_FOUND', 404, () =>
      rbac.deleteRole(attacker.school.id, victim.ownerRole.id),
    )

    assert.equal(failure.code, 'RBAC_ROLE_NOT_FOUND')

    const stillThere = await Role.find(victim.ownerRole.id)
    assert.isNotNull(stillThere)
  })
})

test.group('rbac service | membership persistence', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('returns the access rows written in the same transaction', async ({ assert }) => {
    const school = await makeSchool('School A')
    const { section, academicClass } = await makeClass(school.school.id)

    const { membership } = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
      sectionScope: 'selected',
      sectionIds: [section.id],
      classScope: 'selected',
      classIds: [academicClass.id],
    })

    assert.deepEqual(membership.sectionIds, [section.id])
    assert.deepEqual(membership.classIds, [academicClass.id])
  })

  test('rejects a section that does not belong to the active school', async ({ assert }) => {
    const attacker = await makeSchool('School A')
    const victim = await makeSchool('School B')
    const foreignSection = await makeSection(victim.school.id)

    const failure = await expectApiError('RBAC_SECTION_NOT_IN_SCHOOL', 422, () =>
      rbac.inviteUser(attacker.school.id, {
        email: `invitee-${randomUUID()}@schoolar.test`,
        sectionScope: 'selected',
        sectionIds: [foreignSection.id],
      }),
    )

    assert.equal(failure.code, 'RBAC_SECTION_NOT_IN_SCHOOL')
  })

  test('returns the access rows updated in the same transaction', async ({ assert }) => {
    const school = await makeSchool('School A')
    const firstSection = await makeSection(school.school.id)
    const secondSection = await makeSection(school.school.id)

    const { membership } = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
      sectionScope: 'selected',
      sectionIds: [firstSection.id],
    })

    const updated = await rbac.updateMembership(school.school.id, membership.id, {
      sectionIds: [secondSection.id],
    })

    assert.deepEqual(updated.sectionIds, [secondSection.id])
  })

  test('rejects inviting the same user twice with a stable code', async ({ assert }) => {
    const school = await makeSchool('School A')
    const email = `invitee-${randomUUID()}@schoolar.test`

    await rbac.inviteUser(school.school.id, { email })

    const failure = await expectApiError('RBAC_MEMBERSHIP_ALREADY_EXISTS', 409, () =>
      rbac.inviteUser(school.school.id, { email }),
    )

    assert.equal(failure.code, 'RBAC_MEMBERSHIP_ALREADY_EXISTS')
    assert.equal(failure.status, 409)
  })

  test('never exposes the password of an invited user', async ({ assert }) => {
    const school = await makeSchool('School A')

    const { membership } = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    })

    assert.notProperty(membership.user ?? {}, 'password')
    assert.notInclude(JSON.stringify(membership), 'password')
  })
})

test.group('rbac service | invitations', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('creates a pending membership and accepts a valid invitation once', async ({ assert }) => {
    const school = await makeSchool('School A')
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
      roleId: school.ownerRole.id,
    })

    assert.equal(invitation.membership.status, 'pending')
    assert.isString(invitation.invitationToken)
    assert.notInclude(JSON.stringify(invitation.membership), 'token')

    const accepted = await rbac.acceptInvitation({
      token: invitation.invitationToken,
      password: 'AcceptedPassword123!',
    })

    assert.equal(accepted.status, 'active')
    assert.equal(accepted.role?.id, school.ownerRole.id)

    const stored = await MembershipInvitation.findOrFail(invitation.invitationId)
    assert.equal(stored.status, 'accepted')
    assert.isNotNull(stored.acceptedAt)
    assert.notEqual(stored.tokenHash, invitation.invitationToken)
    assert.notInclude(JSON.stringify(stored.serialize()), invitation.invitationToken)
    assert.notProperty(stored.serialize(), 'tokenHash')

    const user = await User.findOrFail(accepted.user?.id)
    await User.verifyCredentials(user.email, 'AcceptedPassword123!')
  })

  test('rejects an expired invitation', async ({ assert }) => {
    const school = await makeSchool('School A')
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    })

    const stored = await MembershipInvitation.findOrFail(invitation.invitationId)
    stored.expiresAt = DateTime.utc().minus({ minutes: 1 })
    await stored.save()

    const failure = await expectApiError('RBAC_INVITATION_EXPIRED', 410, () =>
      rbac.acceptInvitation({
        token: invitation.invitationToken,
        password: 'AcceptedPassword123!',
      }),
    )

    assert.equal(failure.code, 'RBAC_INVITATION_EXPIRED')
  })

  test('rejects a reused invitation', async ({ assert }) => {
    const school = await makeSchool('School A')
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    })

    await rbac.acceptInvitation({
      token: invitation.invitationToken,
      password: 'AcceptedPassword123!',
    })

    const failure = await expectApiError('RBAC_INVITATION_ALREADY_USED', 409, () =>
      rbac.acceptInvitation({
        token: invitation.invitationToken,
        password: 'AnotherPassword123!',
      }),
    )

    assert.equal(failure.code, 'RBAC_INVITATION_ALREADY_USED')
  })

  test('rejects a revoked invitation', async ({ assert }) => {
    const school = await makeSchool('School A')
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    })

    await rbac.revokeInvitation(school.school.id, invitation.invitationId)

    const failure = await expectApiError('RBAC_INVITATION_REVOKED', 410, () =>
      rbac.acceptInvitation({
        token: invitation.invitationToken,
        password: 'AcceptedPassword123!',
      }),
    )

    assert.equal(failure.code, 'RBAC_INVITATION_REVOKED')
  })

  test('resends a revoked invitation with a new one-time token', async ({ assert }) => {
    const school = await makeSchool('School A')
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    })

    await rbac.revokeInvitation(school.school.id, invitation.invitationId)
    const resent = await rbac.resendInvitation(school.school.id, invitation.invitationId)

    assert.notEqual(resent.invitationToken, invitation.invitationToken)

    const oldFailure = await expectApiError('RBAC_INVITATION_NOT_FOUND', 404, () =>
      rbac.acceptInvitation({
        token: invitation.invitationToken,
        password: 'AcceptedPassword123!',
      }),
    )
    assert.equal(oldFailure.code, 'RBAC_INVITATION_NOT_FOUND')

    const accepted = await rbac.acceptInvitation({
      token: resent.invitationToken,
      password: 'AcceptedPassword123!',
    })

    assert.equal(accepted.status, 'active')
  })

  test('rejects a token that was never issued', async ({ assert }) => {
    const failure = await expectApiError('RBAC_INVITATION_NOT_FOUND', 404, () =>
      rbac.acceptInvitation({
        token: 'this-token-was-never-issued-by-any-invitation',
        password: 'AcceptedPassword123!',
      }),
    )

    assert.equal(failure.code, 'RBAC_INVITATION_NOT_FOUND')
  })

  test('audits invitation lifecycle without exposing the raw token', async ({ assert }) => {
    const school = await makeSchool('School A')
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    }, school.user.id)

    await rbac.revokeInvitation(school.school.id, invitation.invitationId, school.user.id)
    const resent = await rbac.resendInvitation(school.school.id, invitation.invitationId, school.user.id)

    const logs = await AuditLog.query().where('schoolId', school.school.id).orderBy('createdAt', 'asc')

    assert.includeMembers(
      logs.map(log => log.action),
      ['rbac.membership.invited', 'rbac.invitation.revoked', 'rbac.invitation.resent'],
    )
    assert.notInclude(JSON.stringify(logs.map(log => log.serialize())), invitation.invitationToken)
    assert.notInclude(JSON.stringify(logs.map(log => log.serialize())), resent.invitationToken)
  })
})

test.group('rbac service | uniqueness', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('rejects a duplicate school slug with a stable code', async ({ assert }) => {
    const user = await User.create({
      fullName: 'Owner',
      email: `owner-${randomUUID()}@schoolar.test`,
      password: 'Password123!',
    })
    const slug = `school-${randomUUID()}`

    await rbac.createSchoolForOwner(user, { name: 'First', slug })

    const failure = await expectApiError('RBAC_SCHOOL_SLUG_TAKEN', 409, () =>
      rbac.createSchoolForOwner(user, { name: 'Second', slug }),
    )

    assert.equal(failure.code, 'RBAC_SCHOOL_SLUG_TAKEN')
    assert.equal(failure.status, 409)
  })

  test('rejects a duplicate role key inside the same school', async ({ assert }) => {
    const school = await makeSchool('School A')

    await rbac.createRole(school.school.id, { name: 'Bursar', key: 'bursar' })

    const failure = await expectApiError('RBAC_ROLE_KEY_TAKEN', 409, () =>
      rbac.createRole(school.school.id, { name: 'Bursar again', key: 'bursar' }),
    )

    assert.equal(failure.code, 'RBAC_ROLE_KEY_TAKEN')
    assert.equal(failure.status, 409)
  })

  test('rejects unknown permission ids when creating a role', async ({ assert }) => {
    const school = await makeSchool('School A')

    const failure = await expectApiError('RBAC_PERMISSION_NOT_FOUND', 404, () =>
      rbac.createRole(school.school.id, {
        name: 'Bursar',
        key: 'bursar',
        permissionIds: [randomUUID()],
      }),
    )

    assert.equal(failure.code, 'RBAC_PERMISSION_NOT_FOUND')
    assert.equal(failure.status, 404)
  })

  test('rejects unknown permission ids when updating a role', async ({ assert }) => {
    const school = await makeSchool('School A')
    const role = await rbac.createRole(school.school.id, { name: 'Bursar', key: 'bursar' })

    const failure = await expectApiError('RBAC_PERMISSION_NOT_FOUND', 404, () =>
      rbac.updateRole(school.school.id, role.id, { permissionIds: [randomUUID()] }),
    )

    assert.equal(failure.code, 'RBAC_PERMISSION_NOT_FOUND')
  })

  test('deduplicates permission ids before assigning them to a role', async ({ assert }) => {
    const school = await makeSchool('School A')
    const permission = await Permission.firstOrFail()

    const role = await rbac.createRole(school.school.id, {
      name: 'Bursar',
      key: 'bursar',
      permissionIds: [permission.id, permission.id],
    })

    await role.load('permissions')
    assert.lengthOf(role.permissions, 1)
    assert.equal(role.permissions[0].id, permission.id)
  })

  test('allows the same role key in two different schools', async ({ assert }) => {
    const first = await makeSchool('School A')
    const second = await makeSchool('School B')

    await rbac.createRole(first.school.id, { name: 'Bursar', key: 'bursar' })
    const other = await rbac.createRole(second.school.id, { name: 'Bursar', key: 'bursar' })

    assert.equal(other.schoolId, second.school.id)
  })

  test('refuses to delete a system role', async ({ assert }) => {
    const school = await makeSchool('School A')

    const failure = await expectApiError('RBAC_SYSTEM_ROLE_DELETE_FORBIDDEN', 422, () =>
      rbac.deleteRole(school.school.id, school.ownerRole.id),
    )

    assert.equal(failure.code, 'RBAC_SYSTEM_ROLE_DELETE_FORBIDDEN')
    assert.equal(failure.status, 422)
  })

  test('refuses to change the last active owner role', async ({ assert }) => {
    const school = await makeSchool('School A')
    const memberRole = await rbac.createRole(school.school.id, { name: 'Member', key: 'member' })
    const ownerMembership = await Membership.query().where('schoolId', school.school.id).firstOrFail()

    const failure = await expectApiError('RBAC_LAST_OWNER_FORBIDDEN', 422, () =>
      rbac.updateMembership(school.school.id, ownerMembership.id, { roleId: memberRole.id }),
    )

    assert.equal(failure.code, 'RBAC_LAST_OWNER_FORBIDDEN')
  })

  test('refuses to disable the last active owner', async ({ assert }) => {
    const school = await makeSchool('School A')
    const ownerMembership = await Membership.query().where('schoolId', school.school.id).firstOrFail()

    const failure = await expectApiError('RBAC_LAST_OWNER_FORBIDDEN', 422, () =>
      rbac.disableMembership(school.school.id, ownerMembership.id),
    )

    assert.equal(failure.code, 'RBAC_LAST_OWNER_FORBIDDEN')
  })

  test('allows changing one owner when another active owner remains', async ({ assert }) => {
    const school = await makeSchool('School A')
    const anotherOwner = await rbac.inviteUser(school.school.id, {
      email: `owner-${randomUUID()}@schoolar.test`,
      roleId: school.ownerRole.id,
    })
    await rbac.acceptInvitation({
      token: anotherOwner.invitationToken,
      password: 'AcceptedPassword123!',
    })

    const memberRole = await rbac.createRole(school.school.id, { name: 'Member', key: 'member' })
    const updated = await rbac.updateMembership(school.school.id, anotherOwner.membership.id, {
      roleId: memberRole.id,
    })

    assert.equal(updated.role?.id, memberRole.id)
  })

  test('audits role and membership access changes', async ({ assert }) => {
    const school = await makeSchool('School A')
    const role = await rbac.createRole(school.school.id, { name: 'Member', key: 'member' }, school.user.id)
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `member-${randomUUID()}@schoolar.test`,
      roleId: role.id,
    }, school.user.id)

    await rbac.updateMembership(
      school.school.id,
      invitation.membership.id,
      { sectionScope: 'none' },
      school.user.id,
    )
    await rbac.updateRole(school.school.id, role.id, { name: 'Updated member' }, school.user.id)

    const logs = await AuditLog.query().where('schoolId', school.school.id)

    assert.includeMembers(
      logs.map(log => log.action),
      ['rbac.role.created', 'rbac.membership.invited', 'rbac.membership.updated', 'rbac.role.updated'],
    )
    assert.isTrue(logs.every(log => log.actorUserId === school.user.id))
  })

  test('audits deleting a non-system role before removal', async ({ assert }) => {
    const school = await makeSchool('School A')
    const role = await rbac.createRole(school.school.id, { name: 'Member', key: 'member' }, school.user.id)

    await rbac.deleteRole(school.school.id, role.id, school.user.id)

    const log = await AuditLog.query()
      .where('schoolId', school.school.id)
      .where('action', 'rbac.role.deleted')
      .firstOrFail()

    assert.equal(log.actorUserId, school.user.id)
    assert.equal(log.entityId, role.id)
    assert.equal(log.before?.key, 'member')
  })
})

test.group('rbac service | invitation acceptance over HTTP', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('accepts an invitation with no session and no x-school-id header', async ({ client, assert }) => {
    const school = await makeSchool('School A')
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
      roleId: school.ownerRole.id,
    })

    const response = await client.post('/invitations/accept').json({
      token: invitation.invitationToken,
      password: 'AcceptedPassword123!',
      passwordConfirmation: 'AcceptedPassword123!',
    })

    response.assertStatus(200)
    assert.equal(response.body().status, 'active')
  })

  test('rejects an unknown token with a stable HTTP error, not a 500', async ({ client }) => {
    const response = await client.post('/invitations/accept').json({
      token: 'a-token-that-does-not-exist-anywhere-at-all',
      password: 'AcceptedPassword123!',
      passwordConfirmation: 'AcceptedPassword123!',
    })

    response.assertStatus(404)
    response.assertBodyContains({ code: 'RBAC_INVITATION_NOT_FOUND' })
  })
})

test.group('rbac service | database constraints', group => {
  group.each.setup(() => testUtils.db().truncate())

  function isCheckViolation(error: unknown) {
    return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === '23514'
  }

  test('rejects an out-of-range membership status at the database level', async ({ assert }) => {
    const school = await makeSchool('School A')
    const membership = await rbac.getActiveMembership(school.user, school.school.id)

    let error: unknown
    try {
      await db.from('memberships').where('id', membership.id).update({ status: 'not-a-real-status' })
    } catch (thrown) {
      error = thrown
    }

    assert.isTrue(isCheckViolation(error), 'expected a PostgreSQL check_violation (23514)')
  })

  test('rejects an out-of-range membership section scope at the database level', async ({ assert }) => {
    const school = await makeSchool('School A')
    const membership = await rbac.getActiveMembership(school.user, school.school.id)

    let error: unknown
    try {
      await db.from('memberships').where('id', membership.id).update({ section_scope: 'not-a-real-scope' })
    } catch (thrown) {
      error = thrown
    }

    assert.isTrue(isCheckViolation(error), 'expected a PostgreSQL check_violation (23514)')
  })

  test('rejects an out-of-range invitation status at the database level', async ({ assert }) => {
    const school = await makeSchool('School A')
    const invitation = await rbac.inviteUser(school.school.id, {
      email: `invitee-${randomUUID()}@schoolar.test`,
    })

    let error: unknown
    try {
      await db
        .from('membership_invitations')
        .where('id', invitation.invitationId)
        .update({ status: 'not-a-real-status' })
    } catch (thrown) {
      error = thrown
    }

    assert.isTrue(isCheckViolation(error), 'expected a PostgreSQL check_violation (23514)')
  })
})
