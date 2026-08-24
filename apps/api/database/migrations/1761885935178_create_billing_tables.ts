import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('fee_types', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.string('code').notNullable()
      table.string('name').notNullable()
      table.string('description').nullable()
      table.string('category').notNullable()
      table.string('frequency').notNullable()
      table.bigInteger('default_amount_minor').notNullable()
      table.string('currency', 3).notNullable()
      table.boolean('active').notNullable().defaultTo(true)
      table.boolean('mandatory').notNullable().defaultTo(true)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['school_id', 'code'])
      table.check(
        `category in ('enrollment', 'tuition', 'academic', 'service', 'material')`,
        [],
        'fee_types_category_check',
      )
      table.check(`frequency in ('once', 'monthly', 'quarterly', 'yearly')`, [], 'fee_types_frequency_check')
      table.check('default_amount_minor > 0', [], 'fee_types_default_amount_minor_check')
    })

    this.schema.createTable('fee_assignments', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('fee_type_id').notNullable().references('id').inTable('fee_types').onDelete('CASCADE')
      table.string('scope').notNullable()
      table.uuid('class_id').nullable().references('id').inTable('classes').onDelete('CASCADE')
      table.bigInteger('amount_minor').notNullable()
      table.string('due_label').nullable()
      table.date('start_date').notNullable()
      table.date('end_date').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(`scope in ('school', 'class')`, [], 'fee_assignments_scope_check')
      table.check(
        `(scope = 'class' and class_id is not null) or (scope = 'school' and class_id is null)`,
        [],
        'fee_assignments_scope_class_check',
      )
      table.check('amount_minor > 0', [], 'fee_assignments_amount_minor_check')
      table.check('end_date is null or end_date > start_date', [], 'fee_assignments_date_order_check')
    })
    this.schema.raw(`
      create unique index fee_assignments_one_school_scope_per_type
        on fee_assignments (fee_type_id)
        where scope = 'school'
    `)
    this.schema.raw(`
      create unique index fee_assignments_one_per_class_per_type
        on fee_assignments (fee_type_id, class_id)
        where class_id is not null
    `)

    this.schema.createTable('fee_schedule_entries', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('fee_type_id').notNullable().references('id').inTable('fee_types').onDelete('CASCADE')
      table.string('label').notNullable()
      table.date('due_date').notNullable()
      table.bigInteger('amount_minor').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check('amount_minor > 0', [], 'fee_schedule_entries_amount_minor_check')
    })

    this.schema.createTable('fee_discounts', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('fee_type_id').notNullable().references('id').inTable('fee_types').onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('kind').notNullable()
      table.bigInteger('value').notNullable()
      table.boolean('active').notNullable().defaultTo(true)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(`kind in ('percentage', 'fixed')`, [], 'fee_discounts_kind_check')
      table.check(
        `(kind = 'percentage' and value between 0 and 100) or (kind = 'fixed' and value > 0)`,
        [],
        'fee_discounts_value_check',
      )
    })

    this.schema.createTable('student_fee_discounts', table => {
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('student_id').notNullable().references('id').inTable('students').onDelete('CASCADE')
      table
        .uuid('fee_discount_id')
        .notNullable()
        .references('id')
        .inTable('fee_discounts')
        .onDelete('CASCADE')
      table.timestamp('granted_at').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.primary(['student_id', 'fee_discount_id'])
    })
  }

  async down() {
    this.schema.dropTable('student_fee_discounts')
    this.schema.dropTable('fee_discounts')
    this.schema.dropTable('fee_schedule_entries')
    this.schema.dropTable('fee_assignments')
    this.schema.dropTable('fee_types')
  }
}
