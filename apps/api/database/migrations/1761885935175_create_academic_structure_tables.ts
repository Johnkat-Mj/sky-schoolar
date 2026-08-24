import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('school_years', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.string('name').notNullable()
      table.date('start_date').notNullable()
      table.date('end_date').notNullable()
      table.date('enrollment_start_date').nullable()
      table.date('enrollment_end_date').nullable()
      table.string('status').notNullable().defaultTo('planned')
      table.boolean('finance_locked').notNullable().defaultTo(false)
      table.string('note').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['school_id', 'name'])
      table.check(`status in ('planned', 'active', 'closed')`, [], 'school_years_status_check')
      table.check('end_date > start_date', [], 'school_years_date_order_check')
    })
    this.schema.raw(`
      create unique index school_years_one_active_per_school
        on school_years (school_id)
        where status = 'active'
    `)

    this.schema.createTable('sections', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('code').notNullable()
      table.string('description').nullable()
      table.string('status').notNullable().defaultTo('active')
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['school_id', 'code'])
      table.check(`status in ('active', 'inactive')`, [], 'sections_status_check')
    })

    this.schema.createTable('levels', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('section_id').notNullable().references('id').inTable('sections').onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('short_name').nullable()
      table.integer('display_order').notNullable()
      table.uuid('next_level_id').nullable().references('id').inTable('levels').onDelete('SET NULL')
      table.boolean('uses_options').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })

    this.schema.createTable('class_options', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('code').notNullable()
      table.string('description').nullable()
      table.string('status').notNullable().defaultTo('active')
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['school_id', 'code'])
      table.check(`status in ('active', 'inactive')`, [], 'class_options_status_check')
    })

    this.schema.createTable('classes', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table
        .uuid('school_year_id')
        .notNullable()
        .references('id')
        .inTable('school_years')
        .onDelete('CASCADE')
      table.uuid('section_id').notNullable().references('id').inTable('sections').onDelete('CASCADE')
      table.uuid('level_id').notNullable().references('id').inTable('levels').onDelete('CASCADE')
      table
        .uuid('class_option_id')
        .nullable()
        .references('id')
        .inTable('class_options')
        .onDelete('SET NULL')
      table.string('name').notNullable()
      table.string('room').nullable()
      table.integer('capacity').nullable()
      table.string('head_teacher_name').nullable()
      table.string('status').notNullable().defaultTo('active')
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['school_id', 'school_year_id', 'name'])
      table.check(`status in ('active', 'inactive')`, [], 'classes_status_check')
      table.check('capacity is null or capacity >= 0', [], 'classes_capacity_check')
    })

    /**
     * Closes audit finding 5.5: `sections`/`classes` did not exist yet when the
     * access-scope junction tables were created, so `section_id`/`class_id`
     * were free UUIDs with no referential integrity. `RbacService.syncAccesses`
     * now also re-checks tenant ownership at the application layer before
     * writing, mirroring `resolveRoleId`.
     */
    this.schema.alterTable('membership_section_accesses', table => {
      table.foreign('section_id').references('id').inTable('sections').onDelete('CASCADE')
    })
    this.schema.alterTable('membership_class_accesses', table => {
      table.foreign('class_id').references('id').inTable('classes').onDelete('CASCADE')
    })
  }

  async down() {
    this.schema.alterTable('membership_class_accesses', table => {
      table.dropForeign('class_id')
    })
    this.schema.alterTable('membership_section_accesses', table => {
      table.dropForeign('section_id')
    })
    this.schema.dropTable('classes')
    this.schema.dropTable('class_options')
    this.schema.dropTable('levels')
    this.schema.dropTable('sections')
    this.schema.dropTable('school_years')
  }
}
