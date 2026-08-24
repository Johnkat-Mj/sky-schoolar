import { mapPermission, type ApiPermission } from '../permission/mappers.ts'
import type { Role } from './types'

export interface ApiRole {
  id: string
  name: string
  key: string
  description: string | null
  isSystem: boolean
  permissions?: ApiPermission[]
  createdAt: string
  updatedAt: string
}

export function mapRole(role: ApiRole): Role {
  return {
    id: role.id,
    name: role.name,
    key: role.key,
    description: role.description,
    isSystem: role.isSystem,
    permissions: (role.permissions ?? []).map(mapPermission),
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  }
}
