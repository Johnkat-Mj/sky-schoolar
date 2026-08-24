/*
|--------------------------------------------------------------------------
| HTTP rate limiters
|--------------------------------------------------------------------------
|
| Guards the unauthenticated auth endpoints (login, register, invitation
| acceptance) against brute-force and enumeration attempts. Gated by
| RATE_LIMIT_ENABLED, off by default, same pattern as Shield's CSRF flag
| (see docs/backend/06-codes-erreur-api.md): enabling it is a deliberate
| deploy decision, not a side effect of adding the package, and the default
| stays off so the existing test suite is unaffected.
*/

import env from '#start/env'
import limiter from '@adonisjs/limiter/services/main'
import type { HttpLimiter } from '@adonisjs/limiter'

export const throttleAuth = limiter.define('auth', ctx => {
  if (!env.get('RATE_LIMIT_ENABLED', false)) return null

  return limiter
    .allowRequests(5)
    .every('1 minute')
    .usingKey(ctx.request.ip())
    .blockFor('5 minutes') as HttpLimiter<any>
})
