import { BaseTransformer } from '@adonisjs/core/transformers'

import type AuditLog from '#app/audit/models/audit_log'

export default class AuditLogTransformer extends BaseTransformer<AuditLog> {
  toObject() {
    return this.pick(this.resource, [
      'id',
      'actorUserId',
      'action',
      'entityType',
      'entityId',
      'before',
      'after',
      'createdAt',
    ])
  }
}
