import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, table => {
      table.string('locale', 8).notNullable().defaultTo('fr')
      table.string('avatar_url').nullable()
      table.timestamp('email_verified_at').nullable()
      table.timestamp('last_login_at').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, table => {
      table.dropColumn('locale')
      table.dropColumn('avatar_url')
      table.dropColumn('email_verified_at')
      table.dropColumn('last_login_at')
    })
  }
}

