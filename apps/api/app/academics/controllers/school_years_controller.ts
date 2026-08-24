import { HttpContext } from '@adonisjs/core/http'
import AcademicsService from '#app/academics/services/academics_service'
import SchoolYearTransformer from '#app/academics/transformers/school_year_transformer'
import { createSchoolYearValidator, updateSchoolYearValidator } from '#app/academics/validators/academics'

export default class SchoolYearsController {
  private academics = new AcademicsService()

  async index({ schoolContext, serialize }: HttpContext) {
    const years = await this.academics.listSchoolYears(schoolContext.schoolId)
    return serialize.withoutWrapping(SchoolYearTransformer.transform(years))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createSchoolYearValidator)
    const year = await this.academics.createSchoolYear(schoolContext.schoolId, payload, schoolContext.userId)
    return serialize.withoutWrapping(SchoolYearTransformer.transform(year))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateSchoolYearValidator)
    const year = await this.academics.updateSchoolYear(
      schoolContext.schoolId,
      params.yearId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(SchoolYearTransformer.transform(year))
  }

  async activate({ params, schoolContext, serialize }: HttpContext) {
    const year = await this.academics.activateSchoolYear(schoolContext.schoolId, params.yearId, schoolContext.userId)
    return serialize.withoutWrapping(SchoolYearTransformer.transform(year))
  }
}
