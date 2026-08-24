import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * `memberships.status/section_scope/class_scope` and
 * `membership_invitations.status` were free strings, constrained only by
 * VineJS at the HTTP boundary. These checks make the enum a database
 * invariant too, matching the values the application code actually writes.
 */
export default class extends BaseSchema {
  async up() {
    this.schema.raw(`
      alter table memberships
        add constraint memberships_status_check
        check (status in ('active', 'pending', 'disabled'))
    `)
    this.schema.raw(`
      alter table memberships
        add constraint memberships_section_scope_check
        check (section_scope in ('all', 'selected', 'none'))
    `)
    this.schema.raw(`
      alter table memberships
        add constraint memberships_class_scope_check
        check (class_scope in ('all', 'selected', 'none'))
    `)
    this.schema.raw(`
      alter table membership_invitations
        add constraint membership_invitations_status_check
        check (status in ('pending', 'accepted', 'revoked'))
    `)
  }

  async down() {
    this.schema.raw('alter table membership_invitations drop constraint membership_invitations_status_check')
    this.schema.raw('alter table memberships drop constraint memberships_class_scope_check')
    this.schema.raw('alter table memberships drop constraint memberships_section_scope_check')
    this.schema.raw('alter table memberships drop constraint memberships_status_check')
  }
}
