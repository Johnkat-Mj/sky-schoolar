import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'user_sessions'

  async up() {
    this.schema.createTable(this.tableName, table => {
      table.uuid('id').primary().notNullable()
      table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('session_id', 128).notNullable().unique()
      table.string('ip_address', 45).nullable()
      table.text('user_agent').nullable()
      table.timestamp('last_seen_at').notNullable()
      table.timestamp('expires_at').notNullable()
      table.timestamp('revoked_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['user_id', 'revoked_at'], 'user_sessions_user_revoked_index')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
