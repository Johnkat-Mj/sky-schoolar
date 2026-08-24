import type { Member, MemberStatus } from './types'

export interface ApiMember {
  id: string
  status: string
  sectionScope: 'all' | 'selected' | 'none'
  sectionIds?: string[]
  classScope: 'all' | 'selected' | 'none'
  classIds?: string[]
  user: {
    id: string
    fullName: string | null
    email: string
    locale: string
    avatarUrl: string | null
  } | null
  role: { id: string; name: string; key: string } | null
  createdAt: string
  updatedAt: string
}

const memberStatuses = new Set<MemberStatus>(['active', 'pending', 'disabled'])

export function mapMember(member: ApiMember): Member {
  const status = memberStatuses.has(member.status as MemberStatus)
    ? (member.status as MemberStatus)
    : 'disabled'

  return {
    id: member.id,
    status,
    sectionScope: member.sectionScope,
    sectionIds: member.sectionIds ?? [],
    classScope: member.classScope,
    classIds: member.classIds ?? [],
    user: member.user
      ? {
          id: member.user.id,
          name: member.user.fullName ?? member.user.email,
          email: member.user.email,
          locale: member.user.locale,
          avatarUrl: member.user.avatarUrl,
        }
      : null,
    role: member.role,
    createdAt: member.createdAt,
    updatedAt: member.updatedAt,
  }
}
