import type {
  ActiveUserSession,
  EditableUserProfile,
  ProfileLocale,
  SessionContext,
  SessionDeviceKind,
  SessionSchool,
  SessionUser,
  UpdateUserProfilePayload,
} from './types'

export type ApiUser = {
  id: string
  fullName: string | null
  email: string
  locale: string
  avatarUrl: string | null
  emailVerifiedAt: string | null
  lastLoginAt: string | null
  defaultSchoolId: string | null
  createdAt: string | null
  updatedAt: string | null
}

type ApiSchool = {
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

export type ApiSessionContext = {
  user: ApiUser
  school: ApiSchool | null
  membership: {
    id: string
    status: string
    sectionScope: 'all' | 'selected' | 'none'
    classScope: 'all' | 'selected' | 'none'
    role: { id: string; name: string; key: string } | null
  }
  permissions: string[]
}

export type ApiActiveUserSession = {
  id: string
  sessionId: string
  isCurrent: boolean
  ipAddress: string | null
  userAgent: string | null
  lastSeenAt: string
  expiresAt: string
  revokedAt: string | null
}

export function mapSessionUser(user: ApiUser): SessionUser {
  return {
    id: user.id,
    name: user.fullName ?? user.email,
    email: user.email,
    locale: toProfileLocale(user.locale),
    avatarUrl: user.avatarUrl,
    emailVerifiedAt: user.emailVerifiedAt,
    lastLoginAt: user.lastLoginAt,
    defaultSchoolId: user.defaultSchoolId,
    createdAt: user.createdAt ?? '',
    updatedAt: user.updatedAt ?? '',
  }
}

export function toUpdateUserProfilePayload(profile: EditableUserProfile): UpdateUserProfilePayload {
  return {
    fullName: profile.fullName.trim() || null,
    avatarUrl: profile.avatarUrl.trim() || null,
    locale: profile.locale,
  }
}

function toProfileLocale(locale: string): ProfileLocale {
  return locale === 'en' || locale === 'sw' || locale === 'ln' ? locale : 'fr'
}

export function mapSessionSchool(school: ApiSchool): SessionSchool {
  return school
}

export function mapSessionContext(context: ApiSessionContext): SessionContext {
  return {
    user: mapSessionUser(context.user),
    school: context.school ? mapSessionSchool(context.school) : null,
    membership: context.membership,
    permissions: context.permissions,
  }
}

export function mapActiveUserSession(session: ApiActiveUserSession): ActiveUserSession {
  const agent = describeUserAgent(session.userAgent)

  return {
    id: session.id,
    sessionId: session.sessionId,
    isCurrent: session.isCurrent,
    ipAddress: session.ipAddress,
    userAgent: session.userAgent,
    deviceKind: agent.deviceKind,
    operatingSystem: agent.operatingSystem,
    browser: agent.browser,
    lastSeenAt: session.lastSeenAt,
    expiresAt: session.expiresAt,
  }
}

function describeUserAgent(userAgent: string | null): {
  deviceKind: SessionDeviceKind
  operatingSystem: string | null
  browser: string | null
} {
  if (!userAgent) return { deviceKind: 'unknown', operatingSystem: null, browser: null }

  const deviceKind: SessionDeviceKind = /iPhone|iPad|Android|Mobile/i.test(userAgent)
    ? 'mobile'
    : 'desktop'
  const operatingSystem = /iPhone|iPad/i.test(userAgent)
    ? 'iOS'
    : /Android/i.test(userAgent)
      ? 'Android'
      : /Windows/i.test(userAgent)
        ? 'Windows'
        : /Macintosh|Mac OS X/i.test(userAgent)
          ? 'macOS'
          : /Linux/i.test(userAgent)
            ? 'Linux'
            : null
  const browser = /Edg\//i.test(userAgent)
    ? 'Edge'
    : /Firefox\//i.test(userAgent)
      ? 'Firefox'
      : /Chrome\//i.test(userAgent)
        ? 'Chrome'
        : /Safari\//i.test(userAgent)
          ? 'Safari'
          : null

  return { deviceKind, operatingSystem, browser }
}
