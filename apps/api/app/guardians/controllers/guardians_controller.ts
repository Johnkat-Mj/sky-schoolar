import { HttpContext } from '@adonisjs/core/http'
import GuardiansService from '#app/guardians/services/guardians_service'
import GuardianTransformer from '#app/guardians/transformers/guardian_transformer'
import {
  createGuardianValidator,
  updateGuardianValidator,
} from '#app/guardians/validators/guardians'

export default class GuardiansController {
  private guardians = new GuardiansService()

  async index({ request, schoolContext, serialize }: HttpContext) {
    const qs = request.qs() as Record<string, string | undefined>
    const page = qs.page ? Math.max(1, Number(qs.page) || 1) : undefined
    const guardians = await this.guardians.listGuardians(
      schoolContext.schoolId,
      qs.search,
      page,
      Math.min(100, Math.max(1, Number(qs.perPage) || 20)),
    )
    if ('all' in guardians) {
      return {
        data: guardians.all().map(guardian => new GuardianTransformer(guardian).toObject()),
        meta: guardians.getMeta(),
      }
    }
    return serialize.withoutWrapping(GuardianTransformer.transform(guardians))
  }

  async show({ params, schoolContext, serialize }: HttpContext) {
    const guardian = await this.guardians.getGuardian(schoolContext.schoolId, params.guardianId)
    return serialize.withoutWrapping(GuardianTransformer.transform(guardian))
  }

  async store({ request, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(createGuardianValidator)
    const guardian = await this.guardians.createGuardian(
      schoolContext.schoolId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(GuardianTransformer.transform(guardian))
  }

  async update({ request, params, schoolContext, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateGuardianValidator)
    const guardian = await this.guardians.updateGuardian(
      schoolContext.schoolId,
      params.guardianId,
      payload,
      schoolContext.userId,
    )
    return serialize.withoutWrapping(GuardianTransformer.transform(guardian))
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.guardians.deleteGuardian(
      schoolContext.schoolId,
      params.guardianId,
      schoolContext.userId,
    )
  }
}
