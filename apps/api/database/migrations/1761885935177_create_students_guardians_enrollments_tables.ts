import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('students', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.string('matricule').notNullable()
      table.string('first_name').notNullable()
      table.string('last_name').notNullable()
      table.string('gender').notNullable()
      table.date('birth_date').notNullable()
      table.string('birth_place').nullable()
      table.string('status').notNullable().defaultTo('active')
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['school_id', 'matricule'])
      table.check(`gender in ('F', 'M')`, [], 'students_gender_check')
      table.check(`status in ('active', 'inactive')`, [], 'students_status_check')
    })

    this.schema.createTable('guardians', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('user_id').nullable().references('id').inTable('users').onDelete('SET NULL')
      table.string('full_name').notNullable()
      table.string('phone').nullable()
      table.string('email').nullable()
      table.string('address').nullable()
      table.string('preferred_channel').notNullable().defaultTo('sms')
      table.string('notes').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(
        `preferred_channel in ('whatsapp', 'sms', 'email')`,
        [],
        'guardians_preferred_channel_check',
      )
    })
    this.schema.raw(`
      create unique index guardians_user_id_unique
        on guardians (user_id)
        where user_id is not null
    `)

    this.schema.createTable('student_guardians', table => {
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('student_id').notNullable().references('id').inTable('students').onDelete('CASCADE')
      table.uuid('guardian_id').notNullable().references('id').inTable('guardians').onDelete('CASCADE')
      table.string('relation').notNullable()
      table.boolean('is_primary').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.primary(['student_id', 'guardian_id'])
    })
    this.schema.raw(`
      create unique index student_guardians_one_primary_per_student
        on student_guardians (student_id)
        where is_primary = true
    `)

    this.schema.createTable('enrollments', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table
        .uuid('school_year_id')
        .notNullable()
        .references('id')
        .inTable('school_years')
        .onDelete('CASCADE')
      table.uuid('student_id').notNullable().references('id').inTable('students').onDelete('CASCADE')
      table.uuid('class_id').notNullable().references('id').inTable('classes').onDelete('CASCADE')
      table.uuid('guardian_id').nullable().references('id').inTable('guardians').onDelete('SET NULL')
      table.string('request_type').notNullable().defaultTo('new')
      table.string('status').notNullable().defaultTo('draft')
      table.string('note').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['student_id', 'school_year_id'])
      table.check(
        `request_type in ('new', 'reenrollment', 'special')`,
        [],
        'enrollments_request_type_check',
      )
      table.check(
        `status in ('draft', 'pending', 'validated', 'rejected', 'active')`,
        [],
        'enrollments_status_check',
      )
    })
  }

  async down() {
    this.schema.dropTable('enrollments')
    this.schema.dropTable('student_guardians')
    this.schema.dropTable('guardians')
    this.schema.dropTable('students')
  }
}
