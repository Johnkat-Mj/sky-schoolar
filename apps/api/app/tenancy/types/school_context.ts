import type { PermissionKey } from '#identity/constants/permissions'
import type { AccessScope } from '#app/tenancy/models/membership'

export interface SchoolContext {
  userId: string
  schoolId: string
  membershipId: string
  roleId: string | null
  roleKey: string | null
  permissions: ReadonlySet<PermissionKey>
  sectionScope: AccessScope
  classScope: AccessScope
  requestId: string
  source: 'web' | 'desktop' | 'sync' | 'system'
}
