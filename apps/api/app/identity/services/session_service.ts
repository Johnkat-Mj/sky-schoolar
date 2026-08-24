import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import ApiException from '#core/exceptions/api_exception'
import UserSession from '#identity/models/user_session'

export interface SessionSnapshot {
  id: string
  sessionId: string
  ipAddress: string | null
  userAgent: string | null
  lastSeenAt: DateTime
  expiresAt: DateTime
  revokedAt: DateTime | null
}

export default class SessionService {
  async registerSession(payload: {
    userId: string
    sessionId: string
    ipAddress: string | null
    userAgent: string | null
    expiresAt: DateTime
  }) {
    const existing = await UserSession.query().where('sessionId', payload.sessionId).first()
    const session = existing ?? new UserSession()

    session.merge({
      userId: payload.userId,
      sessionId: payload.sessionId,
      ipAddress: payload.ipAddress,
      userAgent: payload.userAgent,
      lastSeenAt: DateTime.utc(),
      expiresAt: payload.expiresAt,
      revokedAt: null,
    })
    await session.save()

    return session
  }

  async listSessions(userId: string) {
    const sessions = await UserSession.query().where('userId', userId).orderBy('createdAt', 'desc')

    const now = DateTime.utc().toMillis()
    return sessions.filter(
      session => session.revokedAt === null && session.expiresAt.toMillis() > now,
    )
  }

  async revokeSession(userId: string, sessionId: string) {
    const session = await UserSession.query()
      .where('userId', userId)
      .where('sessionId', sessionId)
      .first()

    if (!session) {
      throw new ApiException('The requested session does not exist in this account.', {
        code: 'RESOURCE_NOT_FOUND',
        details: { sessionId },
      })
    }

    session.revokedAt = DateTime.utc()
    session.lastSeenAt = DateTime.utc()
    await session.save()

    return session
  }

  async revokeOtherSessions(userId: string, sessionId: string) {
    await db
      .from('user_sessions')
      .where('user_id', userId)
      .whereNot('session_id', sessionId)
      .whereNull('revoked_at')
      .update({
        revoked_at: DateTime.utc().toSQL(),
        updated_at: DateTime.utc().toSQL(),
      })
  }

  async isRevoked(sessionId: string) {
    const session = await UserSession.query().where('sessionId', sessionId).first()

    return !!session && session.revokedAt !== null
  }
}
