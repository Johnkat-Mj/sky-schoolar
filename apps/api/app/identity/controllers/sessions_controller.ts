import { HttpContext } from '@adonisjs/core/http'
import SessionService from '#identity/services/session_service'

export default class SessionsController {
  private sessions = new SessionService()

  async index({ auth, session: currentSession }: HttpContext) {
    const user = auth.getUserOrFail()
    const sessions = await this.sessions.listSessions(user.id)

    return sessions.map(session => ({
      id: session.id,
      sessionId: session.sessionId,
      isCurrent: session.sessionId === currentSession.sessionId,
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
      lastSeenAt: session.lastSeenAt.toISO()!,
      expiresAt: session.expiresAt.toISO()!,
      revokedAt: session.revokedAt?.toISO() ?? null,
    }))
  }

  async destroy({ auth, params, session }: HttpContext) {
    const user = auth.getUserOrFail()
    await this.sessions.revokeSession(user.id, params.sessionId)

    if (session.sessionId === params.sessionId) {
      await auth.use('web').logout()
    }

    return { revoked: true }
  }

  async revokeOthers({ auth, session }: HttpContext) {
    const user = auth.getUserOrFail()
    await this.sessions.revokeOtherSessions(user.id, session.sessionId)
    return { revoked: true }
  }
}
