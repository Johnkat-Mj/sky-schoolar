import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'school_branding_settings'

  async up() {
    this.schema.alterTable(this.tableName, table => {
      table.string('palette_id').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, table => {
      table.dropColumn('palette_id')
    })
  }
}
