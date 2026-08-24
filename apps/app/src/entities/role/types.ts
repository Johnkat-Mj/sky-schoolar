import type { Permission } from '~/entities/permission/types'

export interface Role {
  id: string
  name: string
  key: string
  description: string | null
  isSystem: boolean
  permissions: Permission[]
  createdAt: string
  updatedAt: string
}

export interface CreateRoleInput {
  name: string
  key: string
  description?: string | null
  permissionIds?: string[]
}

export interface UpdateRoleInput {
  name?: string
  description?: string | null
  permissionIds?: string[]
}
