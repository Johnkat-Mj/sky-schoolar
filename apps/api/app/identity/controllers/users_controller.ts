import { HttpContext } from '@adonisjs/core/http'
import RbacService from '#identity/services/rbac_service'
import {
  acceptInvitationValidator,
  inviteUserValidator,
  updateMembershipValidator,
} from '#identity/validators/rbac'

export default class UsersController {
  private rbac = new RbacService()

  async index({ schoolContext }: HttpContext) {
    return this.rbac.listMemberships(schoolContext.schoolId)
  }

  async invite({ request, schoolContext }: HttpContext) {
    const payload = await request.validateUsing(inviteUserValidator)
    const invitation = await this.rbac.inviteUser(schoolContext.schoolId, payload, schoolContext.userId)
    return invitation.membership
  }

  async acceptInvitation({ request }: HttpContext) {
    const payload = await request.validateUsing(acceptInvitationValidator)
    return this.rbac.acceptInvitation(payload)
  }

  async update({ request, params, schoolContext }: HttpContext) {
    const payload = await request.validateUsing(updateMembershipValidator)
    return this.rbac.updateMembership(
      schoolContext.schoolId,
      params.membershipId,
      payload,
      schoolContext.userId,
    )
  }

  async destroy({ params, schoolContext }: HttpContext) {
    return this.rbac.disableMembership(
      schoolContext.schoolId,
      params.membershipId,
      schoolContext.userId,
    )
  }

  async revokeInvitation({ params, schoolContext }: HttpContext) {
    return this.rbac.revokeInvitation(
      schoolContext.schoolId,
      params.invitationId,
      schoolContext.userId,
    )
  }

  async resendInvitation({ params, schoolContext }: HttpContext) {
    const invitation = await this.rbac.resendInvitation(
      schoolContext.schoolId,
      params.invitationId,
      schoolContext.userId,
    )
    return {
      invitationId: invitation.invitationId,
      expiresAt: invitation.expiresAt,
      resent: true,
    }
  }
}
