import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('schools', table => {
      table.timestamp('onboarding_completed_at').nullable()
    })

    this.schema.createTable('school_onboarding_states', table => {
      table.uuid('id').primary().notNullable()
      table
        .uuid('school_id')
        .notNullable()
        .unique()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.string('status').notNullable().defaultTo('in_progress')
      table.string('current_step').notNullable().defaultTo('school-profile')
      table.jsonb('completed_steps').notNullable().defaultTo('{}')
      table.integer('version').notNullable().defaultTo(1)
      table
        .uuid('started_by_user_id')
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('RESTRICT')
      table
        .uuid('completed_by_user_id')
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table.timestamp('started_at').notNullable()
      table.timestamp('completed_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(
        `status in ('in_progress', 'completed', 'abandoned')`,
        [],
        'school_onboarding_status_check',
      )
      table.check('version > 0', [], 'school_onboarding_version_check')
    })
  }

  async down() {
    this.schema.dropTable('school_onboarding_states')
    this.schema.alterTable('schools', table => table.dropColumn('onboarding_completed_at'))
  }
}
