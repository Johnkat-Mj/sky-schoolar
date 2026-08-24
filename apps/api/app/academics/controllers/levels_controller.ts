import { HttpContext } from '@adonisjs/core/http'
import AcademicsService from '#app/academics/services/academics_service'
import LevelTransformer from '#app/academics/transformers/level_transformer'
import { createLevelValidator, updateLevelValidator } from '#app/academics/validators/academics'

export default class LevelsController {
  private academics = new AcademicsService()

  async index({ request, schoolContext, serialize }: HttpContext) {
    const sectionId = request.qs().sectionId as string | undefined
    const levels = await this.academics.listLevels(schoolContext.schoolId, sectionId)
    return serialize.withoutWrapping(LevelTransformer.transform(levels))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createLevelValidator)
    const level = await this.academics.createLevel(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(LevelTransformer.transform(level))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateLevelValidator)
    const level = await this.academics.updateLevel(
      schoolContext.schoolId,
      params.levelId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(LevelTransformer.transform(level))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.academics.deleteLevel(schoolContext.schoolId, params.levelId, schoolContext.userId)
  }
}
