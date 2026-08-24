import { HttpContext } from '@adonisjs/core/http'
import SettingsService from '#app/settings/services/settings_service'
import FinancialAccountTransformer from '#app/settings/transformers/financial_account_transformer'
import {
  createFinancialAccountValidator,
  updateFinancialAccountValidator,
} from '#app/settings/validators/settings'

export default class FinancialAccountsController {
  private settings = new SettingsService()

  async index({ schoolContext, serialize }: HttpContext) {
    const { accounts, defaultAccountId } = await this.settings.listFinancialAccounts(schoolContext.schoolId)
    return serialize.withoutWrapping(FinancialAccountTransformer.transform(accounts, defaultAccountId))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createFinancialAccountValidator)
    const { account, defaultAccountId } = await this.settings.createFinancialAccount(
      schoolContext.schoolId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FinancialAccountTransformer.transform(account, defaultAccountId))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateFinancialAccountValidator)
    const { account, defaultAccountId } = await this.settings.updateFinancialAccount(
      schoolContext.schoolId,
      params.accountId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(FinancialAccountTransformer.transform(account, defaultAccountId))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.settings.deleteFinancialAccount(schoolContext.schoolId, params.accountId, schoolContext.userId)
  }
}
