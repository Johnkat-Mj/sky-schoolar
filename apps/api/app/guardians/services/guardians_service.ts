import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import ApiException from '#core/exceptions/api_exception'
import Guardian from '#app/guardians/models/guardian'
import Membership from '#app/tenancy/models/membership'
import AuditService from '#app/audit/services/audit_service'

const PG_UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false
  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

export default class GuardiansService {
  private audit = new AuditService()

  async listGuardians(schoolId: string, search?: string, page?: number, perPage = 20) {
    const query = Guardian.query().where('schoolId', schoolId).preload('students')
    if (search) {
      const term = `%${search}%`
      query.where(builder => {
        builder.whereILike('fullName', term).orWhereILike('phone', term).orWhereILike('email', term)
      })
    }
    query.orderBy('fullName', 'asc')
    return page ? query.paginate(page, perPage) : query
  }

  async getGuardian(schoolId: string, guardianId: string) {
    const guardian = await this.findGuardianOrFail(schoolId, guardianId)
    await guardian.load('students')
    return guardian
  }

  async createGuardian(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    try {
      return await db.transaction(async trx => {
        const userId = await this.resolveUserId(schoolId, payload.userId, trx)

        const guardian = new Guardian()
        guardian.useTransaction(trx)
        guardian.merge({
          schoolId,
          userId,
          fullName: payload.fullName,
          phone: payload.phone ?? null,
          email: payload.email ?? null,
          address: payload.address ?? null,
          preferredChannel: payload.preferredChannel ?? 'sms',
          notes: payload.notes ?? null,
        })
        await guardian.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'guardians.guardian.created',
            entityType: 'guardian',
            entityId: guardian.id,
            after: this.snapshot(guardian),
          },
          trx,
        )

        return guardian
      })
    } catch (error) {
      if (isUniqueViolation(error, 'guardians_user_id_unique')) {
        throw new ApiException('This user account is already linked to a guardian.', {
          code: 'GUARDIAN_USER_ALREADY_LINKED',
          details: { userId: payload.userId },
        })
      }
      throw error
    }
  }

  async updateGuardian(
    schoolId: string,
    guardianId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    try {
      return await db.transaction(async trx => {
        const guardian = await this.findGuardianOrFail(schoolId, guardianId, trx)
        const before = this.snapshot(guardian)

        const userId =
          payload.userId === undefined
            ? guardian.userId
            : await this.resolveUserId(schoolId, payload.userId, trx)

        guardian.useTransaction(trx)
        guardian.merge({ ...payload, userId })
        await guardian.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'guardians.guardian.updated',
            entityType: 'guardian',
            entityId: guardian.id,
            before,
            after: this.snapshot(guardian),
          },
          trx,
        )

        return guardian
      })
    } catch (error) {
      if (isUniqueViolation(error, 'guardians_user_id_unique')) {
        throw new ApiException('This user account is already linked to a guardian.', {
          code: 'GUARDIAN_USER_ALREADY_LINKED',
          details: { userId: payload.userId },
        })
      }
      throw error
    }
  }

  async deleteGuardian(schoolId: string, guardianId: string, actorUserId?: string | null) {
    const guardian = await this.findGuardianOrFail(schoolId, guardianId)

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'guardians.guardian.deleted',
      entityType: 'guardian',
      entityId: guardian.id,
      before: this.snapshot(guardian),
    })

    await guardian.delete()
    return { deleted: true }
  }

  /**
   * `userId` is attacker controlled and, mirroring `StaffService`, must belong
   * to an active membership of the same school before being trusted.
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
        code: 'GUARDIAN_USER_NOT_IN_SCHOOL',
        details: { userId },
      })
    }

    return userId
  }

  private snapshot(guardian: Guardian) {
    return {
      fullName: guardian.fullName,
      phone: guardian.phone,
      email: guardian.email,
      userId: guardian.userId,
    }
  }

  private async findGuardianOrFail(
    schoolId: string,
    guardianId: string,
    trx?: TransactionClientContract,
  ) {
    const guardian = await Guardian.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', guardianId)
      .first()

    if (!guardian) {
      throw new ApiException('The requested guardian does not exist in this school.', {
        code: 'GUARDIAN_NOT_FOUND',
        details: { guardianId },
      })
    }

    return guardian
  }
}
