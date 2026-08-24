import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import AuditLog from '#app/audit/models/audit_log'

interface AuditPayload {
  schoolId?: string | null
  actorUserId?: string | null
  action: string
  entityType: string
  entityId?: string | null
  before?: Record<string, unknown> | null
  after?: Record<string, unknown> | null
  ipAddress?: string | null
}

export default class AuditService {
  async record(payload: AuditPayload, trx?: TransactionClientContract) {
    const auditLog = new AuditLog()
    if (trx) auditLog.useTransaction(trx)

    auditLog.merge({
      schoolId: payload.schoolId ?? null,
      actorUserId: payload.actorUserId ?? null,
      action: payload.action,
      entityType: payload.entityType,
      entityId: payload.entityId ?? null,
      before: payload.before ?? null,
      after: payload.after ?? null,
      ipAddress: payload.ipAddress ?? null,
    })

    await auditLog.save()
    return auditLog
  }
}
