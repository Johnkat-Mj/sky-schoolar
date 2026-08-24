import type { Permission } from './types'

export interface ApiPermission {
  id: string
  module: string
  action: string
  key: string
  description: string | null
}

export function mapPermission(permission: ApiPermission): Permission {
  return {
    id: permission.id,
    module: permission.module,
    action: permission.action,
    key: permission.key,
    description: permission.description,
  }
}

export function groupPermissions(permissions: Permission[]) {
  return Object.entries(
    permissions.reduce<Record<string, Permission[]>>((groups, permission) => {
      const group = groups[permission.module] ?? []
      group.push(permission)
      groups[permission.module] = group
      return groups
    }, {}),
  ).map(([module, items]) => ({ module, permissions: items }))
}
