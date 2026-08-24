import { HttpContext } from '@adonisjs/core/http'
import SettingsService from '#app/settings/services/settings_service'
import SchoolBrandingTransformer from '#app/settings/transformers/school_branding_transformer'
import { updateBrandingValidator } from '#app/settings/validators/settings'

export default class SchoolBrandingController {
  private settings = new SettingsService()

  async show({ schoolContext, serialize }: HttpContext) {
    const branding = await this.settings.getBranding(schoolContext.schoolId)
    return serialize.withoutWrapping(SchoolBrandingTransformer.transform(branding))
  }

  async update({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateBrandingValidator)
    const branding = await this.settings.updateBranding(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(SchoolBrandingTransformer.transform(branding))
  }
}
