import { HttpContext } from '@adonisjs/core/http'
import SettingsService from '#app/settings/services/settings_service'
import SchoolFinanceTransformer from '#app/settings/transformers/school_finance_transformer'
import { updateFinanceSettingsValidator } from '#app/settings/validators/settings'

export default class SchoolFinanceController {
  private settings = new SettingsService()

  async show({ schoolContext, serialize }: HttpContext) {
    const finance = await this.settings.getFinanceSettings(schoolContext.schoolId)
    return serialize.withoutWrapping(SchoolFinanceTransformer.transform(finance))
  }

  async update({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateFinanceSettingsValidator)
    const finance = await this.settings.updateFinanceSettings(
      schoolContext.schoolId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(SchoolFinanceTransformer.transform(finance))
  }
}
