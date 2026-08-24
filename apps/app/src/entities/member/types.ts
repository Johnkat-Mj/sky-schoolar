export type MemberStatus = 'active' | 'pending' | 'disabled'
export type MemberAccessScope = 'all' | 'selected' | 'none'

export interface MemberUser {
  id: string
  name: string
  email: string
  locale: string
  avatarUrl: string | null
}

export interface MemberRoleSummary {
  id: string
  name: string
  key: string
}

export interface Member {
  id: string
  status: MemberStatus
  sectionScope: MemberAccessScope
  sectionIds: string[]
  classScope: MemberAccessScope
  classIds: string[]
  user: MemberUser | null
  role: MemberRoleSummary | null
  createdAt: string
  updatedAt: string
}

export interface InviteMemberInput {
  fullName?: string
  email: string
  roleId?: string
}

export interface UpdateMemberAccessInput {
  roleId?: string | null
  status?: 'active' | 'disabled'
  sectionScope?: MemberAccessScope
  sectionIds?: string[]
  classScope?: MemberAccessScope
  classIds?: string[]
}
