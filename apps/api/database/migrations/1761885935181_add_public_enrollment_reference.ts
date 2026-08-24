import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('enrollments', table => {
      table.string('public_reference').nullable().unique()
      table.boolean('submitted_from_public').notNullable().defaultTo(false)
    })
  }

  async down() {
    this.schema.alterTable('enrollments', table => {
      table.dropColumn('submitted_from_public')
      table.dropColumn('public_reference')
    })
  }
}
