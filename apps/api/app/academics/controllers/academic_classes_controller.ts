import { HttpContext } from '@adonisjs/core/http'
import AcademicsService from '#app/academics/services/academics_service'
import AcademicClassTransformer from '#app/academics/transformers/academic_class_transformer'
import { createAcademicClassValidator, updateAcademicClassValidator } from '#app/academics/validators/academics'

export default class AcademicClassesController {
  private academics = new AcademicsService()

  async index({ request, schoolContext, serialize }: HttpContext) {
    const qs = request.qs() as Record<string, string | undefined>
    const classes = await this.academics.listClasses(schoolContext.schoolId, {
      schoolYearId: qs.schoolYearId,
      sectionId: qs.sectionId,
      levelId: qs.levelId,
    })
    return serialize.withoutWrapping(AcademicClassTransformer.transform(classes))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createAcademicClassValidator)
    const academicClass = await this.academics.createAcademicClass(
      schoolContext.schoolId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(AcademicClassTransformer.transform(academicClass))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateAcademicClassValidator)
    const academicClass = await this.academics.updateAcademicClass(
      schoolContext.schoolId,
      params.classId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(AcademicClassTransformer.transform(academicClass))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.academics.deleteAcademicClass(schoolContext.schoolId, params.classId, schoolContext.userId)
  }
}
