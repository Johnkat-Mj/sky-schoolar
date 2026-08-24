import { HttpContext } from '@adonisjs/core/http'
import AcademicsService from '#app/academics/services/academics_service'
import SectionTransformer from '#app/academics/transformers/section_transformer'
import { createSectionValidator, updateSectionValidator } from '#app/academics/validators/academics'

export default class SectionsController {
  private academics = new AcademicsService()

  async index({ schoolContext, serialize }: HttpContext) {
    const sections = await this.academics.listSections(schoolContext.schoolId)
    return serialize.withoutWrapping(SectionTransformer.transform(sections))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createSectionValidator)
    const section = await this.academics.createSection(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(SectionTransformer.transform(section))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateSectionValidator)
    const section = await this.academics.updateSection(
      schoolContext.schoolId,
      params.sectionId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(SectionTransformer.transform(section))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.academics.deleteSection(schoolContext.schoolId, params.sectionId, schoolContext.userId)
  }
}
