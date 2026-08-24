import { HttpContext } from '@adonisjs/core/http'
import AcademicsService from '#app/academics/services/academics_service'
import ClassOptionTransformer from '#app/academics/transformers/class_option_transformer'
import { createClassOptionValidator, updateClassOptionValidator } from '#app/academics/validators/academics'

export default class ClassOptionsController {
  private academics = new AcademicsService()

  async index({ schoolContext, serialize }: HttpContext) {
    const options = await this.academics.listClassOptions(schoolContext.schoolId)
    return serialize.withoutWrapping(ClassOptionTransformer.transform(options))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createClassOptionValidator)
    const option = await this.academics.createClassOption(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(ClassOptionTransformer.transform(option))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateClassOptionValidator)
    const option = await this.academics.updateClassOption(
      schoolContext.schoolId,
      params.optionId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(ClassOptionTransformer.transform(option))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.academics.deleteClassOption(schoolContext.schoolId, params.optionId, schoolContext.userId)
  }
}
