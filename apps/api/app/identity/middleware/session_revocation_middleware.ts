import type { NextFn } from '@adonisjs/core/types/http'
import type { HttpContext } from '@adonisjs/core/http'
import SessionService from '#identity/services/session_service'

/**
 * Revokes access to sessions that were explicitly invalidated through the
 * server-side registry. It runs after auth initialization so public probes
 * like `/is-authenticated` can see the user disappear immediately.
 */
export default class SessionRevocationMiddleware {
  private sessions = new SessionService()

  async handle(ctx: HttpContext, next: NextFn) {
    if (ctx.session.sessionId && (await this.sessions.isRevoked(ctx.session.sessionId))) {
      await ctx.auth.use('web').logout()
    }

    return next()
  }
}
