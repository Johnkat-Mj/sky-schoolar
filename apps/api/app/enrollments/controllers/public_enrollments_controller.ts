import type { HttpContext } from '@adonisjs/core/http'
import PublicEnrollmentService from '#app/enrollments/services/public_enrollment_service'
import {
  publicEnrollmentOptionsValidator,
  publicEnrollmentTrackingValidator,
  publicEnrollmentValidator,
} from '#app/enrollments/validators/public_enrollment'

export default class PublicEnrollmentsController {
  private publicEnrollments = new PublicEnrollmentService()

  async options({ request }: HttpContext) {
    const { schoolSlug } = await request.validateUsing(publicEnrollmentOptionsValidator)
    return this.publicEnrollments.options(schoolSlug)
  }

  async store({ request }: HttpContext) {
    const payload = await request.validateUsing(publicEnrollmentValidator)
    return this.publicEnrollments.submit(payload)
  }

  async show({ request }: HttpContext) {
    const { reference, phone } = await request.validateUsing(publicEnrollmentTrackingValidator)
    return this.publicEnrollments.track(reference, phone)
  }
}
