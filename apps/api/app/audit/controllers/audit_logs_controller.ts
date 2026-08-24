import { HttpContext } from '@adonisjs/core/http'
import AuditLog from '#app/audit/models/audit_log'
import AuditLogTransformer from '#app/audit/transformers/audit_log_transformer'

const MAX_RESULTS = 200

export default class AuditLogsController {
  async index({ request, schoolContext, serialize }: HttpContext) {
    const qs = request.qs() as Record<string, string | undefined>

    const query = AuditLog.query().where('schoolId', schoolContext.schoolId).orderBy('createdAt', 'desc')
    if (qs.entityType) query.where('entityType', qs.entityType)
    if (qs.action) query.where('action', qs.action)
    if (qs.actorUserId) query.where('actorUserId', qs.actorUserId)
    if (qs.entityId) query.where('entityId', qs.entityId)

    const logs = await query.limit(MAX_RESULTS)
    return serialize.withoutWrapping(AuditLogTransformer.transform(logs))
  }
}
