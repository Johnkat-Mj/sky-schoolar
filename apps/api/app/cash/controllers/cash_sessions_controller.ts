import { HttpContext } from '@adonisjs/core/http'
import CashService from '#app/cash/services/cash_service'
import CashSessionTransformer from '#app/cash/transformers/cash_session_transformer'
import { closeCashSessionValidator, openCashSessionValidator } from '#app/cash/validators/cash'

export default class CashSessionsController {
  private cash = new CashService()

  async index({ schoolContext, serialize }: HttpContext) {
    const sessions = await this.cash.listSessions(schoolContext.schoolId)
    return serialize.withoutWrapping(CashSessionTransformer.transform(sessions))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(openCashSessionValidator)
    const session = await this.cash.openSession(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(CashSessionTransformer.transform(session))
  }

  async confirm({ params, schoolContext, serialize }: HttpContext) {
    const session = await this.cash.confirmSession(schoolContext.schoolId, params.sessionId, schoolContext.userId)
    return serialize.withoutWrapping(CashSessionTransformer.transform(session))
  }

  async close({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(closeCashSessionValidator)
    const session = await this.cash.closeSession(
      schoolContext.schoolId,
      params.sessionId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(CashSessionTransformer.transform(session))
  }
}
