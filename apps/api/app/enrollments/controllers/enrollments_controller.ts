import { HttpContext } from '@adonisjs/core/http'
import EnrollmentsService from '#app/enrollments/services/enrollments_service'
import EnrollmentTransformer from '#app/enrollments/transformers/enrollment_transformer'
import {
  createEnrollmentValidator,
  transitionEnrollmentValidator,
  updateEnrollmentValidator,
} from '#app/enrollments/validators/enrollments'

export default class EnrollmentsController {
  private enrollments = new EnrollmentsService()

  async index({ request, schoolContext, serialize }: HttpContext) {
    const qs = request.qs() as Record<string, string | undefined>
    const enrollments = await this.enrollments.listEnrollments(schoolContext.schoolId, {
      schoolYearId: qs.schoolYearId,
      studentId: qs.studentId,
      status: qs.status,
      requestType: qs.requestType,
      search: qs.search,
      page: qs.page ? Math.max(1, Number(qs.page) || 1) : undefined,
      perPage: Math.min(100, Math.max(1, Number(qs.perPage) || 20)),
    })
    if ('all' in enrollments) {
      return {
        data: enrollments.all().map(enrollment => new EnrollmentTransformer(enrollment).toObject()),
        meta: enrollments.getMeta(),
      }
    }
    return serialize.withoutWrapping(EnrollmentTransformer.transform(enrollments))
  }

  async show({ params, schoolContext, serialize }: HttpContext) {
    const enrollment = await this.enrollments.getEnrollment(
      schoolContext.schoolId,
      params.enrollmentId,
    )
    return serialize.withoutWrapping(EnrollmentTransformer.transform(enrollment))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createEnrollmentValidator)
    const enrollment = await this.enrollments.createEnrollment(
      schoolContext.schoolId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(EnrollmentTransformer.transform(enrollment))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateEnrollmentValidator)
    const enrollment = await this.enrollments.updateEnrollment(
      schoolContext.schoolId,
      params.enrollmentId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(EnrollmentTransformer.transform(enrollment))
  }

  async transition({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(transitionEnrollmentValidator)
    const enrollment = await this.enrollments.transition(
      schoolContext.schoolId,
      params.enrollmentId,
      payload.action,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(EnrollmentTransformer.transform(enrollment))
  }
}
