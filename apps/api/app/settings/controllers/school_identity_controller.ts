import { HttpContext } from '@adonisjs/core/http'
import SettingsService from '#app/settings/services/settings_service'
import SchoolIdentityTransformer from '#app/settings/transformers/school_identity_transformer'
import { updateSchoolIdentityValidator } from '#app/settings/validators/settings'

export default class SchoolIdentityController {
  private settings = new SettingsService()

  async show({ schoolContext, serialize }: HttpContext) {
    const school = await this.settings.getIdentity(schoolContext.schoolId)
    return serialize.withoutWrapping(SchoolIdentityTransformer.transform(school))
  }

  async update({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateSchoolIdentityValidator)
    const school = await this.settings.updateIdentity(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(SchoolIdentityTransformer.transform(school))
  }
}
