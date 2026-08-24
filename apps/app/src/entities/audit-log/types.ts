export interface AuditLogSnapshot {
  [key: string]: unknown
}

export interface AuditLog {
  id: string
  actorUserId: string | null
  action: string
  entityType: string
  entityId: string | null
  before: AuditLogSnapshot | null
  after: AuditLogSnapshot | null
  createdAt: string
}

export interface AuditLogFilters {
  entityType?: string
  action?: string
  actorUserId?: string
  entityId?: string
}
