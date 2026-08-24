import type { HttpContext } from '@adonisjs/core/http'
import OnboardingService from '#app/onboarding/services/onboarding_service'
import {
  academicStructureStepValidator,
  brandingStepValidator,
  completeOnboardingValidator,
  invitationStepValidator,
  operationsStepValidator,
  schoolProfileStepValidator,
  schoolYearStepValidator,
} from '#app/onboarding/validators/onboarding'

export default class OnboardingController {
  private service = new OnboardingService()

  show({ params, auth }: HttpContext) {
    return this.service.show(params.schoolId, auth.getUserOrFail().id)
  }

  async schoolProfile({ params, auth, request }: HttpContext) {
    const payload = await request.validateUsing(schoolProfileStepValidator)
    return this.service.updateSchoolProfile(params.schoolId, auth.getUserOrFail().id, payload)
  }

  async branding({ params, auth, request }: HttpContext) {
    const payload = await request.validateUsing(brandingStepValidator)
    return this.service.configureBranding(params.schoolId, auth.getUserOrFail().id, payload)
  }

  async schoolYear({ params, auth, request }: HttpContext) {
    const payload = await request.validateUsing(schoolYearStepValidator)
    return this.service.configureSchoolYear(params.schoolId, auth.getUserOrFail().id, payload)
  }

  async academicStructure({ params, auth, request }: HttpContext) {
    const payload = await request.validateUsing(academicStructureStepValidator)
    return this.service.configureAcademicStructure(
      params.schoolId,
      auth.getUserOrFail().id,
      payload,
    )
  }

  async operations({ params, auth, request }: HttpContext) {
    const payload = await request.validateUsing(operationsStepValidator)
    return this.service.configureOperations(params.schoolId, auth.getUserOrFail().id, payload)
  }

  async invitations({ params, auth, request }: HttpContext) {
    const payload = await request.validateUsing(invitationStepValidator)
    return this.service.inviteTeam(params.schoolId, auth.getUserOrFail().id, payload)
  }

  async complete({ params, auth, request }: HttpContext) {
    const payload = await request.validateUsing(completeOnboardingValidator)
    return this.service.complete(params.schoolId, auth.getUserOrFail().id, payload.version)
  }
}
