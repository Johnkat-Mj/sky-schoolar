import { HttpContext } from '@adonisjs/core/http'
import SettingsService from '#app/settings/services/settings_service'
import SchoolReceiptTransformer from '#app/settings/transformers/school_receipt_transformer'
import { updateReceiptSettingsValidator } from '#app/settings/validators/settings'

export default class SchoolReceiptsController {
  private settings = new SettingsService()

  async show({ schoolContext, serialize }: HttpContext) {
    const receipt = await this.settings.getReceiptSettings(schoolContext.schoolId)
    return serialize.withoutWrapping(SchoolReceiptTransformer.transform(receipt))
  }

  async update({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateReceiptSettingsValidator)
    const receipt = await this.settings.updateReceiptSettings(
      schoolContext.schoolId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(SchoolReceiptTransformer.transform(receipt))
  }
}
