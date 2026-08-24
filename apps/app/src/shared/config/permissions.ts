export interface PermissionContext {
  roleKey: string | null
  permissions: string[]
}

export function hasSchoolPermission(context: PermissionContext, permission: string) {
  return context.roleKey === 'owner' || context.permissions.includes(permission)
}
