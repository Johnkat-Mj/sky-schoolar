import { HttpContext } from '@adonisjs/core/http'
import SettingsService from '#app/settings/services/settings_service'
import CurrencyTransformer from '#app/settings/transformers/currency_transformer'
import { createCurrencyValidator, updateCurrencyValidator } from '#app/settings/validators/settings'

export default class CurrenciesController {
  private settings = new SettingsService()

  async index({ schoolContext, serialize }: HttpContext) {
    const currencies = await this.settings.listCurrencies(schoolContext.schoolId)
    return serialize.withoutWrapping(CurrencyTransformer.transform(currencies))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createCurrencyValidator)
    const currency = await this.settings.createCurrency(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(CurrencyTransformer.transform(currency))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateCurrencyValidator)
    const currency = await this.settings.updateCurrency(
      schoolContext.schoolId,
      params.currencyId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(CurrencyTransformer.transform(currency))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.settings.deleteCurrency(schoolContext.schoolId, params.currencyId, schoolContext.userId)
  }
}
