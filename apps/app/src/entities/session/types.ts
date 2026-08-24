export interface SessionUser {
  id: string
  name: string
  email: string
  locale: ProfileLocale
  avatarUrl: string | null
  emailVerifiedAt: string | null
  lastLoginAt: string | null
  defaultSchoolId: string | null
  createdAt: string
  updatedAt: string
}

export type ProfileLocale = 'fr' | 'en' | 'sw' | 'ln'

export interface EditableUserProfile {
  fullName: string
  avatarUrl: string
  locale: ProfileLocale
}

export interface UpdateUserProfilePayload {
  fullName: string | null
  avatarUrl: string | null
  locale: ProfileLocale
}

export interface SessionSchool {
  id: string
  name: string
  legalName: string | null
  slug: string
  code: string | null
  registrationNumber: string | null
  email: string | null
  phone: string | null
  secondaryPhone: string | null
  address: string | null
  city: string | null
  province: string | null
  country: string
  website: string | null
  baseCurrency: string
  timezone: string
  defaultLocale: string
  status: string
}

export type MembershipStatus = 'active' | 'pending' | 'disabled' | (string & {})
export type AccessScope = 'all' | 'selected' | 'none'

export interface SessionMembership {
  id: string
  status: MembershipStatus
  sectionScope: AccessScope
  classScope: AccessScope
  role: {
    id: string
    name: string
    key: string
  } | null
}

export interface SessionContext {
  user: SessionUser
  school: SessionSchool | null
  membership: SessionMembership
  permissions: string[]
}

export type SessionDeviceKind = 'desktop' | 'mobile' | 'unknown'

export interface ActiveUserSession {
  id: string
  sessionId: string
  isCurrent: boolean
  ipAddress: string | null
  userAgent: string | null
  deviceKind: SessionDeviceKind
  operatingSystem: string | null
  browser: string | null
  lastSeenAt: string
  expiresAt: string
}
