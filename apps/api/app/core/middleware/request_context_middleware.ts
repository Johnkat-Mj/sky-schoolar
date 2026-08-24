import { randomUUID } from 'node:crypto'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class RequestContextMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const incomingRequestId = ctx.request.header('x-request-id')?.trim()
    ctx.requestId = incomingRequestId || randomUUID()
    ctx.response.header('x-request-id', ctx.requestId)

    return next()
  }
}

declare module '@adonisjs/core/http' {
  interface HttpContext {
    requestId: string
  }
}
