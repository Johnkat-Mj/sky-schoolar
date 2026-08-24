import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('membership_invitations', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table
        .uuid('membership_id')
        .notNullable()
        .references('id')
        .inTable('memberships')
        .onDelete('CASCADE')
      table.string('email', 254).notNullable()
      table.string('token_hash', 64).notNullable().unique()
      table.string('status').notNullable().defaultTo('pending')
      table.timestamp('expires_at').notNullable()
      table.timestamp('accepted_at').nullable()
      table.timestamp('revoked_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['school_id', 'email'])
      table.index(['membership_id', 'status'])
    })
  }

  async down() {
    this.schema.dropTable('membership_invitations')
  }
}
