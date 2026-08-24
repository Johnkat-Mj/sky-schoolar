import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('staff_members', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('user_id').nullable().references('id').inTable('users').onDelete('SET NULL')
      table.string('full_name').notNullable()
      table.string('kind').notNullable()
      table.string('function_title').notNullable()
      table.string('phone').nullable()
      table.string('email').nullable()
      table.string('status').notNullable().defaultTo('active')
      table.date('hire_date').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(
        `kind in ('teacher', 'administrative', 'finance', 'support')`,
        [],
        'staff_members_kind_check',
      )
      table.check(
        `status in ('active', 'on_leave', 'inactive')`,
        [],
        'staff_members_status_check',
      )
    })
    /**
     * A staff member's linked login account, when set, must be unique: two
     * staff records cannot both claim the same user.
     */
    this.schema.raw(`
      create unique index staff_members_user_id_unique
        on staff_members (user_id)
        where user_id is not null
    `)

    this.schema.createTable('staff_assignments', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table
        .uuid('staff_member_id')
        .notNullable()
        .references('id')
        .inTable('staff_members')
        .onDelete('CASCADE')
      table.string('label').notNullable()
      table.string('scope').notNullable()
      table.date('start_date').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable('staff_assignments')
    this.schema.dropTable('staff_members')
  }
}
