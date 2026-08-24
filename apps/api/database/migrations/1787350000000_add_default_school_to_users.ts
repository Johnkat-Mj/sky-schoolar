import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, table => {
      table
        .uuid('default_school_id')
        .nullable()
        .references('id')
        .inTable('schools')
        .onDelete('SET NULL')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, table => {
      table.dropColumn('default_school_id')
    })
  }
}
