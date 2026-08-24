import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'sessions'

  async up() {
    this.schema.createTable(this.tableName, table => {
      table.string('id', 128).primary().notNullable()
      table.text('data').notNullable()
      table.timestamp('expires_at', { useTz: true }).notNullable()
      table.index(['expires_at'], 'sessions_expires_at_index')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
