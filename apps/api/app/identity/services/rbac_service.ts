import { createHash, randomBytes } from 'node:crypto'

import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import ApiException from '#core/exceptions/api_exception'
import User from '#identity/models/user'
import Role from '#identity/models/role'
import Permission from '#identity/models/permission'
import MembershipInvitation from '#identity/models/membership_invitation'
import School from '#app/tenancy/models/school'
import Membership, { type AccessScope } from '#app/tenancy/models/membership'
import { systemPermissions } from '#identity/constants/permissions'
import AuditService from '#app/audit/services/audit_service'
import SchoolOnboardingState from '#app/onboarding/models/school_onboarding_state'

const PG_UNIQUE_VIOLATION = '23505'
const INVITATION_TTL_DAYS = 7

/**
 * Detects a PostgreSQL unique violation, optionally for one specific
 * constraint. Used to translate races into stable API errors: the explicit
 * pre-checks below cover the common path, the constraint is the backstop.
 */
function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false

  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

function generateInvitationToken() {
  return randomBytes(32).toString('base64url')
}

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export interface AccessPayload {
  sectionScope?: AccessScope
  sectionIds?: string[]
  classScope?: AccessScope
  classIds?: string[]
}

export interface InviteUserResult {
  membership: Awaited<ReturnType<RbacService['serializeMembership']>>
  invitationToken: string
  invitationId: string
  expiresAt: DateTime
}

export default class RbacService {
  private audit = new AuditService()

  async ensureSystemPermissions() {
    for (const [module, action, key, description] of systemPermissions) {
      await Permission.updateOrCreate({ key }, { module, action, key, description })
    }
  }

  async createSchoolForOwner(
    user: User,
    payload: Record<string, any>,
    options: { startOnboarding?: boolean } = {},
  ) {
    await this.ensureSystemPermissions()

    try {
      return await this.createSchoolForOwnerUnsafe(user, payload, options)
    } catch (error) {
      if (isUniqueViolation(error, 'schools_slug_unique')) {
        throw new ApiException('A school with this slug already exists.', {
          code: 'RBAC_SCHOOL_SLUG_TAKEN',
          details: { slug: payload.slug },
        })
      }
      throw error
    }
  }

  private async createSchoolForOwnerUnsafe(
    user: User,
    payload: Record<string, any>,
    options: { startOnboarding?: boolean },
  ) {
    return db.transaction(async trx => {
      const school = new School()
      school.useTransaction(trx)
      school.merge({
        name: payload.name,
        slug: payload.slug,
        legalName: payload.legalName ?? null,
        email: payload.email ?? null,
        phone: payload.phone ?? null,
        city: payload.city ?? null,
        country: payload.country ?? 'CD',
        baseCurrency: payload.baseCurrency ?? 'USD',
        timezone: payload.timezone ?? 'Africa/Lubumbashi',
        defaultLocale: payload.defaultLocale ?? 'fr',
      })
      await school.save()

      const ownerRole = new Role()
      ownerRole.useTransaction(trx)
      ownerRole.merge({
        schoolId: school.id,
        name: 'Owner',
        key: 'owner',
        description: 'Accès complet à l’école',
        isSystem: true,
      })
      await ownerRole.save()

      const permissions = await Permission.query({ client: trx })
      await ownerRole.related('permissions').attach(permissions.map(permission => permission.id))

      const membership = new Membership()
      membership.useTransaction(trx)
      membership.merge({
        schoolId: school.id,
        userId: user.id,
        roleId: ownerRole.id,
        status: 'active',
        sectionScope: 'all',
        classScope: 'all',
        joinedAt: DateTime.utc(),
      })
      await membership.save()

      if (options.startOnboarding) {
        const onboarding = new SchoolOnboardingState()
        onboarding.useTransaction(trx)
        onboarding.merge({
          schoolId: school.id,
          status: 'in_progress',
          currentStep: 'school-profile',
          completedSteps: {},
          version: 1,
          startedByUserId: user.id,
          completedByUserId: null,
          startedAt: DateTime.utc(),
          completedAt: null,
        })
        await onboarding.save()
      }

      return { school, membership, role: ownerRole }
    })
  }

  async getActiveMembership(user: User, schoolId: string) {
    const query = Membership.query()
      .where('userId', user.id)
      .where('status', 'active')
      .preload('school')
      .preload('role', roleQuery => roleQuery.preload('permissions'))

    query.where('schoolId', schoolId)

    const membership = await query.first()
    if (!membership) {
      throw new ApiException('No active membership was found for this school.', {
        code: 'TENANCY_MEMBERSHIP_NOT_FOUND',
        status: 403,
        details: { schoolId },
      })
    }

    return membership
  }

  async listMemberships(schoolId: string) {
    const memberships = await Membership.query()
      .where('schoolId', schoolId)
      .preload('user')
      .preload('role')
      .orderBy('createdAt', 'asc')

    return Promise.all(memberships.map(membership => this.serializeMembership(membership)))
  }

  /**
   * Resolves a role id coming from a mutation payload.
   *
   * The id is attacker controlled, so it must be re-checked inside the active
   * tenant: attaching a role owned by another school would import that role's
   * permissions into the current one.
   */
  private async resolveRoleId(
    schoolId: string,
    roleId: string | null | undefined,
    trx: TransactionClientContract,
  ) {
    if (!roleId) return null

    const role = await Role.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', roleId)
      .first()

    if (!role) {
      throw new ApiException('The requested role does not exist in this school.', {
        code: 'RBAC_ROLE_NOT_FOUND',
        details: { roleId },
      })
    }

    return role.id
  }

  private async resolvePermissionIds(
    permissionIds: string[] | undefined,
    trx: TransactionClientContract,
  ) {
    if (!permissionIds) return undefined

    const uniqueIds = [...new Set(permissionIds)]
    const permissions = await Permission.query({ client: trx }).whereIn('id', uniqueIds)
    const foundIds = new Set(permissions.map(permission => permission.id))
    const missingIds = uniqueIds.filter(permissionId => !foundIds.has(permissionId))

    if (missingIds.length) {
      throw new ApiException('One or more permissions do not exist.', {
        code: 'RBAC_PERMISSION_NOT_FOUND',
        details: { permissionIds: missingIds },
      })
    }

    return uniqueIds
  }

  private async assertSchoolKeepsActiveOwner(
    schoolId: string,
    membership: Membership,
    nextRoleId: string | null,
    nextStatus: string,
    trx: TransactionClientContract,
  ) {
    const currentRole = membership.roleId
      ? await Role.query({ client: trx })
          .where('schoolId', schoolId)
          .where('id', membership.roleId)
          .first()
      : null

    if (currentRole?.key !== 'owner' || membership.status !== 'active') return
    if (nextStatus === 'active' && nextRoleId === membership.roleId) return

    const otherOwner = await Membership.query({ client: trx })
      .join('roles', 'roles.id', 'memberships.role_id')
      .where('memberships.school_id', schoolId)
      .where('memberships.status', 'active')
      .where('roles.school_id', schoolId)
      .where('roles.key', 'owner')
      .whereNot('memberships.id', membership.id)
      .first()

    if (!otherOwner) {
      throw new ApiException('A school must keep at least one active owner.', {
        code: 'RBAC_LAST_OWNER_FORBIDDEN',
        details: { membershipId: membership.id },
      })
    }
  }

  private membershipSnapshot(membership: Membership) {
    return {
      id: membership.id,
      schoolId: membership.schoolId,
      userId: membership.userId,
      roleId: membership.roleId,
      status: membership.status,
      sectionScope: membership.sectionScope,
      classScope: membership.classScope,
    }
  }

  private roleSnapshot(role: Role) {
    return {
      id: role.id,
      schoolId: role.schoolId,
      name: role.name,
      key: role.key,
      description: role.description,
      isSystem: role.isSystem,
      permissionIds: role.permissions?.map(permission => permission.id) ?? [],
    }
  }

  async inviteUser(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ): Promise<InviteUserResult> {
    try {
      return await db.transaction(async trx => {
        const roleId = await this.resolveRoleId(schoolId, payload.roleId, trx)

        let user = await User.query({ client: trx }).where('email', payload.email).first()
        if (!user) {
          user = new User()
          user.useTransaction(trx)
          user.merge({
            fullName: payload.fullName ?? null,
            email: payload.email,
            password: randomBytes(48).toString('base64url'),
          })
          await user.save()
        }

        const existing = await Membership.query({ client: trx })
          .where('schoolId', schoolId)
          .where('userId', user.id)
          .first()
        if (existing) {
          throw new ApiException('This user already belongs to the school.', {
            code: 'RBAC_MEMBERSHIP_ALREADY_EXISTS',
            details: { membershipId: existing.id },
          })
        }

        const membership = new Membership()
        membership.useTransaction(trx)
        membership.merge({
          schoolId,
          userId: user.id,
          roleId,
          status: 'pending',
          sectionScope: payload.sectionScope ?? 'all',
          classScope: payload.classScope ?? 'all',
          joinedAt: DateTime.utc(),
        })
        await membership.save()
        await this.syncAccesses(schoolId, membership.id, payload, trx)

        const invitationToken = generateInvitationToken()
        const invitation = new MembershipInvitation()
        invitation.useTransaction(trx)
        invitation.merge({
          schoolId,
          membershipId: membership.id,
          email: payload.email,
          tokenHash: hashToken(invitationToken),
          status: 'pending',
          expiresAt: DateTime.utc().plus({ days: INVITATION_TTL_DAYS }),
        })
        await invitation.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'rbac.membership.invited',
            entityType: 'membership',
            entityId: membership.id,
            after: {
              membership: this.membershipSnapshot(membership),
              invitationId: invitation.id,
              expiresAt: invitation.expiresAt.toISO(),
            },
          },
          trx,
        )

        await membership.load('user')
        await membership.load('role')
        return {
          membership: await this.serializeMembership(membership, trx),
          invitationToken,
          invitationId: invitation.id,
          expiresAt: invitation.expiresAt,
        }
      })
    } catch (error) {
      if (isUniqueViolation(error, 'memberships_school_id_user_id_unique')) {
        throw new ApiException('This user already belongs to the school.', {
          code: 'RBAC_MEMBERSHIP_ALREADY_EXISTS',
        })
      }
      throw error
    }
  }

  async acceptInvitation(payload: { token: string; password: string }) {
    return db.transaction(async trx => {
      const invitation = await MembershipInvitation.query({ client: trx })
        .where('tokenHash', hashToken(payload.token))
        .preload('membership', membershipQuery => membershipQuery.preload('user').preload('role'))
        .first()

      if (!invitation) {
        throw new ApiException('The invitation token is invalid.', {
          code: 'RBAC_INVITATION_NOT_FOUND',
        })
      }

      if (invitation.status === 'accepted') {
        throw new ApiException('This invitation has already been used.', {
          code: 'RBAC_INVITATION_ALREADY_USED',
          details: { invitationId: invitation.id },
        })
      }

      if (invitation.status === 'revoked' || invitation.revokedAt) {
        throw new ApiException('This invitation has been revoked.', {
          code: 'RBAC_INVITATION_REVOKED',
          details: { invitationId: invitation.id },
        })
      }

      if (invitation.expiresAt <= DateTime.utc()) {
        throw new ApiException('This invitation has expired.', {
          code: 'RBAC_INVITATION_EXPIRED',
          details: { invitationId: invitation.id },
        })
      }

      const membership = invitation.membership
      membership.useTransaction(trx)
      membership.status = 'active'
      membership.joinedAt = DateTime.utc()
      await membership.save()

      const user = membership.user
      user.useTransaction(trx)
      user.password = payload.password
      await user.save()

      invitation.useTransaction(trx)
      invitation.status = 'accepted'
      invitation.acceptedAt = DateTime.utc()
      await invitation.save()

      await this.audit.record(
        {
          schoolId: invitation.schoolId,
          actorUserId: user.id,
          action: 'rbac.invitation.accepted',
          entityType: 'membership_invitation',
          entityId: invitation.id,
          after: {
            membershipId: membership.id,
            userId: user.id,
            acceptedAt: invitation.acceptedAt.toISO(),
          },
        },
        trx,
      )

      return this.serializeMembership(membership, trx)
    })
  }

  async revokeInvitation(schoolId: string, invitationId: string, actorUserId?: string | null) {
    return db.transaction(async trx => {
      const invitation = await MembershipInvitation.query({ client: trx })
        .where('schoolId', schoolId)
        .where('id', invitationId)
        .first()

      if (!invitation) {
        throw new ApiException('The invitation does not exist in this school.', {
          code: 'RBAC_INVITATION_NOT_FOUND',
          details: { invitationId },
        })
      }

      if (invitation.status === 'accepted') {
        throw new ApiException('This invitation has already been used.', {
          code: 'RBAC_INVITATION_ALREADY_USED',
          details: { invitationId },
        })
      }

      const before = {
        status: invitation.status,
        revokedAt: invitation.revokedAt?.toISO() ?? null,
      }

      invitation.useTransaction(trx)
      invitation.status = 'revoked'
      invitation.revokedAt = DateTime.utc()
      await invitation.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'rbac.invitation.revoked',
          entityType: 'membership_invitation',
          entityId: invitation.id,
          before,
          after: {
            status: invitation.status,
            revokedAt: invitation.revokedAt.toISO(),
          },
        },
        trx,
      )

      return { revoked: true }
    })
  }

  async resendInvitation(schoolId: string, invitationId: string, actorUserId?: string | null) {
    return db.transaction(async trx => {
      const invitation = await MembershipInvitation.query({ client: trx })
        .where('schoolId', schoolId)
        .where('id', invitationId)
        .first()

      if (!invitation) {
        throw new ApiException('The invitation does not exist in this school.', {
          code: 'RBAC_INVITATION_NOT_FOUND',
          details: { invitationId },
        })
      }

      if (invitation.status === 'accepted') {
        throw new ApiException('This invitation has already been used.', {
          code: 'RBAC_INVITATION_ALREADY_USED',
          details: { invitationId },
        })
      }

      const invitationToken = generateInvitationToken()
      invitation.useTransaction(trx)
      invitation.tokenHash = hashToken(invitationToken)
      invitation.status = 'pending'
      invitation.revokedAt = null
      invitation.expiresAt = DateTime.utc().plus({ days: INVITATION_TTL_DAYS })
      await invitation.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'rbac.invitation.resent',
          entityType: 'membership_invitation',
          entityId: invitation.id,
          after: {
            status: invitation.status,
            expiresAt: invitation.expiresAt.toISO(),
          },
        },
        trx,
      )

      return {
        invitationToken,
        invitationId: invitation.id,
        expiresAt: invitation.expiresAt,
      }
    })
  }

  async updateMembership(
    schoolId: string,
    membershipId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const membership = await Membership.query({ client: trx })
        .where('schoolId', schoolId)
        .where('id', membershipId)
        .first()

      if (!membership) {
        throw new ApiException('The requested membership does not exist in this school.', {
          code: 'RBAC_MEMBERSHIP_NOT_FOUND',
          details: { membershipId },
        })
      }

      const nextRoleId =
        payload.roleId === undefined
          ? membership.roleId
          : await this.resolveRoleId(schoolId, payload.roleId, trx)
      const nextStatus = payload.status ?? membership.status

      await this.assertSchoolKeepsActiveOwner(schoolId, membership, nextRoleId, nextStatus, trx)

      const before = this.membershipSnapshot(membership)

      membership.useTransaction(trx)
      membership.merge({
        roleId: nextRoleId,
        status: nextStatus,
        sectionScope: payload.sectionScope ?? membership.sectionScope,
        classScope: payload.classScope ?? membership.classScope,
      })
      await membership.save()
      await this.syncAccesses(schoolId, membership.id, payload, trx)

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'rbac.membership.updated',
          entityType: 'membership',
          entityId: membership.id,
          before,
          after: this.membershipSnapshot(membership),
        },
        trx,
      )

      await membership.load('user')
      await membership.load('role')
      return await this.serializeMembership(membership, trx)
    })
  }

  async disableMembership(schoolId: string, membershipId: string, actorUserId?: string | null) {
    return db.transaction(async trx => {
      const membership = await Membership.query({ client: trx })
        .where('schoolId', schoolId)
        .where('id', membershipId)
        .first()

      if (!membership) {
        throw new ApiException('The requested membership does not exist in this school.', {
          code: 'RBAC_MEMBERSHIP_NOT_FOUND',
          details: { membershipId },
        })
      }

      await this.assertSchoolKeepsActiveOwner(
        schoolId,
        membership,
        membership.roleId,
        'disabled',
        trx,
      )

      const before = this.membershipSnapshot(membership)

      membership.useTransaction(trx)
      membership.status = 'disabled'
      await membership.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'rbac.membership.disabled',
          entityType: 'membership',
          entityId: membership.id,
          before,
          after: this.membershipSnapshot(membership),
        },
        trx,
      )

      await membership.load('user')
      await membership.load('role')
      return this.serializeMembership(membership, trx)
    })
  }

  async createRole(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    try {
      return await db.transaction(async trx => {
        const permissionIds = await this.resolvePermissionIds(payload.permissionIds, trx)
        const role = new Role()
        role.useTransaction(trx)
        role.merge({
          schoolId,
          name: payload.name,
          key: payload.key,
          description: payload.description ?? null,
          isSystem: false,
        })
        await role.save()
        if (permissionIds) await role.related('permissions').sync(permissionIds, false, trx)
        await role.load('permissions')
        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'rbac.role.created',
            entityType: 'role',
            entityId: role.id,
            after: this.roleSnapshot(role),
          },
          trx,
        )
        return role
      })
    } catch (error) {
      if (isUniqueViolation(error, 'roles_school_id_key_unique')) {
        throw new ApiException('A role with this key already exists in the school.', {
          code: 'RBAC_ROLE_KEY_TAKEN',
          details: { key: payload.key },
        })
      }
      throw error
    }
  }

  async updateRole(
    schoolId: string,
    roleId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const role = await this.findRoleOrFail(schoolId, roleId, trx)
      await role.load('permissions')
      const before = this.roleSnapshot(role)

      role.useTransaction(trx)
      role.merge({
        name: payload.name ?? role.name,
        description: payload.description === undefined ? role.description : payload.description,
      })
      await role.save()
      if (payload.permissionIds) {
        const permissionIds = await this.resolvePermissionIds(payload.permissionIds, trx)
        await role.related('permissions').sync(permissionIds ?? [], false, trx)
      }
      await role.load('permissions')
      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'rbac.role.updated',
          entityType: 'role',
          entityId: role.id,
          before,
          after: this.roleSnapshot(role),
        },
        trx,
      )
      return role
    })
  }

  async deleteRole(schoolId: string, roleId: string, actorUserId?: string | null) {
    return db.transaction(async trx => {
      const role = await this.findRoleOrFail(schoolId, roleId, trx)
      if (role.isSystem) {
        throw new ApiException('System roles cannot be deleted', {
          code: 'RBAC_SYSTEM_ROLE_DELETE_FORBIDDEN',
        })
      }

      await role.load('permissions')
      const before = this.roleSnapshot(role)

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'rbac.role.deleted',
          entityType: 'role',
          entityId: role.id,
          before,
        },
        trx,
      )

      role.useTransaction(trx)
      await role.delete()
      return { deleted: true }
    })
  }
  /**
   * Always scoped by school so a role from another tenant reports as missing
   * rather than as forbidden, which would confirm its existence.
   */
  private async findRoleOrFail(schoolId: string, roleId: string, trx?: TransactionClientContract) {
    const role = await Role.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', roleId)
      .first()

    if (!role) {
      throw new ApiException('The requested role does not exist in this school.', {
        code: 'RBAC_ROLE_NOT_FOUND',
        details: { roleId },
      })
    }

    return role
  }

  /**
   * `trx` must be forwarded when serializing inside a transaction: the access
   * rows are read back straight after being written, and a pooled connection
   * outside the transaction cannot see them yet.
   */
  async serializeMembership(membership: Membership, trx?: TransactionClientContract) {
    const client = trx ?? db

    const sectionIds = await client
      .from('membership_section_accesses')
      .where('membership_id', membership.id)
      .select('section_id')
    const classIds = await client
      .from('membership_class_accesses')
      .where('membership_id', membership.id)
      .select('class_id')

    return {
      id: membership.id,
      status: membership.status,
      sectionScope: membership.sectionScope,
      sectionIds: sectionIds.map(row => row.section_id),
      classScope: membership.classScope,
      classIds: classIds.map(row => row.class_id),
      user: membership.user
        ? {
            id: membership.user.id,
            fullName: membership.user.fullName,
            email: membership.user.email,
            locale: membership.user.locale,
            avatarUrl: membership.user.avatarUrl,
          }
        : null,
      role: membership.role
        ? {
            id: membership.role.id,
            name: membership.role.name,
            key: membership.role.key,
          }
        : null,
      createdAt: membership.createdAt,
      updatedAt: membership.updatedAt,
    }
  }

  /**
   * `sectionIds`/`classIds` are attacker controlled, so each id is re-checked
   * against the active school before being written, mirroring
   * `resolveRoleId`. Raw table queries are used instead of importing the
   * academics models: `identity` sits below `academics` in the module
   * dependency order (see docs/work-plan/01-decisions-architecture.md), so
   * this module must not import from it.
   */
  private async syncAccesses(
    schoolId: string,
    membershipId: string,
    payload: AccessPayload,
    trx: TransactionClientContract,
  ) {
    if (payload.sectionIds) {
      if (payload.sectionIds.length) {
        const uniqueIds = [...new Set(payload.sectionIds)]
        const found = await trx
          .from('sections')
          .where('school_id', schoolId)
          .whereIn('id', uniqueIds)
          .select('id')
        if (found.length !== uniqueIds.length) {
          throw new ApiException('One or more sections do not exist in this school.', {
            code: 'RBAC_SECTION_NOT_IN_SCHOOL',
            details: { sectionIds: payload.sectionIds },
          })
        }
      }

      await trx.from('membership_section_accesses').where('membership_id', membershipId).delete()
      if (payload.sectionIds.length) {
        await trx
          .table('membership_section_accesses')
          .multiInsert(
            payload.sectionIds.map(sectionId => ({
              membership_id: membershipId,
              section_id: sectionId,
            })),
          )
      }
    }

    if (payload.classIds) {
      if (payload.classIds.length) {
        const uniqueIds = [...new Set(payload.classIds)]
        const found = await trx
          .from('classes')
          .where('school_id', schoolId)
          .whereIn('id', uniqueIds)
          .select('id')
        if (found.length !== uniqueIds.length) {
          throw new ApiException('One or more classes do not exist in this school.', {
            code: 'RBAC_CLASS_NOT_IN_SCHOOL',
            details: { classIds: payload.classIds },
          })
        }
      }

      await trx.from('membership_class_accesses').where('membership_id', membershipId).delete()
      if (payload.classIds.length) {
        await trx
          .table('membership_class_accesses')
          .multiInsert(
            payload.classIds.map(classId => ({ membership_id: membershipId, class_id: classId })),
          )
      }
    }
  }
}
