import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import ApiException from '#core/exceptions/api_exception'
import StaffMember from '#app/staff/models/staff_member'
import StaffAssignment from '#app/staff/models/staff_assignment'
import Membership from '#app/tenancy/models/membership'
import AuditService from '#app/audit/services/audit_service'

const PG_UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false
  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

export default class StaffService {
  private audit = new AuditService()

  async listStaffMembers(
    schoolId: string,
    filters: { kind?: string; status?: string; search?: string } = {},
  ) {
    const query = StaffMember.query().where('schoolId', schoolId).preload('assignments')
    if (filters.kind) query.where('kind', filters.kind)
    if (filters.status) query.where('status', filters.status)
    if (filters.search) {
      const search = `%${filters.search}%`
      query.where(group => {
        group
          .whereILike('fullName', search)
          .orWhereILike('functionTitle', search)
          .orWhereILike('email', search)
      })
    }
    return query.orderBy('fullName', 'asc')
  }

  async createStaffMember(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    try {
      return await db.transaction(async trx => {
        const userId = await this.resolveUserId(schoolId, payload.userId, trx)

        const member = new StaffMember()
        member.useTransaction(trx)
        member.merge({
          schoolId,
          userId,
          fullName: payload.fullName,
          kind: payload.kind,
          functionTitle: payload.functionTitle,
          phone: payload.phone ?? null,
          email: payload.email ?? null,
          status: 'active',
          hireDate: payload.hireDate,
        })
        await member.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'staff.member.created',
            entityType: 'staff_member',
            entityId: member.id,
            after: this.snapshot(member),
          },
          trx,
        )

        await member.load('assignments')
        return member
      })
    } catch (error) {
      if (isUniqueViolation(error, 'staff_members_user_id_unique')) {
        throw new ApiException('This user account is already linked to a staff member.', {
          code: 'STAFF_USER_ALREADY_LINKED',
          details: { userId: payload.userId },
        })
      }
      throw error
    }
  }

  async updateStaffMember(
    schoolId: string,
    staffMemberId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    try {
      return await db.transaction(async trx => {
        const member = await this.findStaffMemberOrFail(schoolId, staffMemberId, trx)
        const before = this.snapshot(member)

        const userId =
          payload.userId === undefined
            ? member.userId
            : await this.resolveUserId(schoolId, payload.userId, trx)

        member.useTransaction(trx)
        member.merge({ ...payload, userId })
        await member.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'staff.member.updated',
            entityType: 'staff_member',
            entityId: member.id,
            before,
            after: this.snapshot(member),
          },
          trx,
        )

        await member.load('assignments')
        return member
      })
    } catch (error) {
      if (isUniqueViolation(error, 'staff_members_user_id_unique')) {
        throw new ApiException('This user account is already linked to a staff member.', {
          code: 'STAFF_USER_ALREADY_LINKED',
          details: { userId: payload.userId },
        })
      }
      throw error
    }
  }

  async deleteStaffMember(schoolId: string, staffMemberId: string, actorUserId?: string | null) {
    const member = await this.findStaffMemberOrFail(schoolId, staffMemberId)

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'staff.member.deleted',
      entityType: 'staff_member',
      entityId: member.id,
      before: this.snapshot(member),
    })

    await member.delete()
    return { deleted: true }
  }

  async createAssignment(
    schoolId: string,
    staffMemberId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    await this.findStaffMemberOrFail(schoolId, staffMemberId)

    const assignment = new StaffAssignment()
    assignment.merge({
      schoolId,
      staffMemberId,
      label: payload.label,
      scope: payload.scope,
      startDate: payload.startDate,
    })
    await assignment.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'staff.assignment.created',
      entityType: 'staff_assignment',
      entityId: assignment.id,
      after: assignment.toJSON(),
    })

    return assignment
  }

  async deleteAssignment(
    schoolId: string,
    staffMemberId: string,
    assignmentId: string,
    actorUserId?: string | null,
  ) {
    await this.findStaffMemberOrFail(schoolId, staffMemberId)

    const assignment = await StaffAssignment.query()
      .where('schoolId', schoolId)
      .where('staffMemberId', staffMemberId)
      .where('id', assignmentId)
      .first()

    if (!assignment) {
      throw new ApiException('The requested assignment does not exist for this staff member.', {
        code: 'STAFF_ASSIGNMENT_NOT_FOUND',
        details: { assignmentId },
      })
    }

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'staff.assignment.deleted',
      entityType: 'staff_assignment',
      entityId: assignment.id,
      before: assignment.toJSON(),
    })

    await assignment.delete()
    return { deleted: true }
  }

  /**
   * `userId` is attacker controlled. Linking a staff record to a user who
   * has no active membership in this school would let one school's staff
   * page leak the identity of an unrelated account, so membership is
   * re-checked here, mirroring `RbacService.resolveRoleId`.
   */
  private async resolveUserId(
    schoolId: string,
    userId: string | null | undefined,
    trx: TransactionClientContract,
  ) {
    if (!userId) return null

    const membership = await Membership.query({ client: trx })
      .where('schoolId', schoolId)
      .where('userId', userId)
      .where('status', 'active')
      .first()

    if (!membership) {
      throw new ApiException('This user has no active membership in this school.', {
        code: 'STAFF_USER_NOT_IN_SCHOOL',
        details: { userId },
      })
    }

    return userId
  }

  private snapshot(member: StaffMember) {
    return {
      fullName: member.fullName,
      kind: member.kind,
      functionTitle: member.functionTitle,
      status: member.status,
      userId: member.userId,
    }
  }

  private async findStaffMemberOrFail(
    schoolId: string,
    staffMemberId: string,
    trx?: TransactionClientContract,
  ) {
    const member = await StaffMember.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', staffMemberId)
      .first()

    if (!member) {
      throw new ApiException('The requested staff member does not exist in this school.', {
        code: 'STAFF_MEMBER_NOT_FOUND',
        details: { staffMemberId },
      })
    }

    return member
  }
}
