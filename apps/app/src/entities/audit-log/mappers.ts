import type { AuditLog, AuditLogSnapshot } from './types'

export interface ApiAuditLog {
  id: string
  actorUserId?: string | null
  action: string
  entityType: string
  entityId?: string | null
  before?: unknown
  after?: unknown
  createdAt: string
}

function snapshot(value: unknown): AuditLogSnapshot | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as AuditLogSnapshot)
    : null
}

export const mapAuditLog = (value: ApiAuditLog): AuditLog => ({
  id: value.id,
  actorUserId: value.actorUserId ?? null,
  action: value.action,
  entityType: value.entityType,
  entityId: value.entityId ?? null,
  before: snapshot(value.before),
  after: snapshot(value.after),
  createdAt: value.createdAt,
})

export function countChangedFields(log: AuditLog) {
  return new Set([...Object.keys(log.before ?? {}), ...Object.keys(log.after ?? {})]).size
}
