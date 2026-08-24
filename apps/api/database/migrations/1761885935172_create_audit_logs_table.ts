import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('audit_logs', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').nullable().references('id').inTable('schools').onDelete('SET NULL')
      table.uuid('actor_user_id').nullable().references('id').inTable('users').onDelete('SET NULL')
      table.string('action').notNullable()
      table.string('entity_type').notNullable()
      table.uuid('entity_id').nullable()
      table.jsonb('before').nullable()
      table.jsonb('after').nullable()
      table.string('ip_address').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['school_id', 'created_at'])
      table.index(['entity_type', 'entity_id'])
      table.index(['actor_user_id', 'created_at'])
    })
  }

  async down() {
    this.schema.dropTable('audit_logs')
  }
}
