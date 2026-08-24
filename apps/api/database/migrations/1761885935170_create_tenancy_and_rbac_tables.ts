import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('schools', table => {
      table.uuid('id').primary().notNullable()
      table.string('name').notNullable()
      table.string('legal_name').nullable()
      table.string('slug').notNullable().unique()
      table.string('code').nullable().unique()
      table.string('email', 254).nullable()
      table.string('phone').nullable()
      table.string('address').nullable()
      table.string('city').nullable()
      table.string('country', 2).notNullable().defaultTo('CD')
      table.string('base_currency', 3).notNullable().defaultTo('USD')
      table.string('timezone').notNullable().defaultTo('Africa/Lubumbashi')
      table.string('status').notNullable().defaultTo('active')
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })

    this.schema.createTable('permissions', table => {
      table.uuid('id').primary().notNullable()
      table.string('module').notNullable()
      table.string('action').notNullable()
      table.string('key').notNullable().unique()
      table.string('description').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })

    this.schema.createTable('roles', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('key').notNullable()
      table.string('description').nullable()
      table.boolean('is_system').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.unique(['school_id', 'key'])
    })

    this.schema.createTable('role_permissions', table => {
      table.uuid('role_id').notNullable().references('id').inTable('roles').onDelete('CASCADE')
      table.uuid('permission_id').notNullable().references('id').inTable('permissions').onDelete('CASCADE')
      table.primary(['role_id', 'permission_id'])
    })

    this.schema.createTable('memberships', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.uuid('role_id').nullable().references('id').inTable('roles').onDelete('SET NULL')
      table.string('status').notNullable().defaultTo('active')
      table.string('section_scope').notNullable().defaultTo('all')
      table.string('class_scope').notNullable().defaultTo('all')
      table.timestamp('joined_at').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.unique(['school_id', 'user_id'])
    })

    this.schema.createTable('membership_section_accesses', table => {
      table.uuid('membership_id').notNullable().references('id').inTable('memberships').onDelete('CASCADE')
      table.uuid('section_id').notNullable()
      table.primary(['membership_id', 'section_id'])
    })

    this.schema.createTable('membership_class_accesses', table => {
      table.uuid('membership_id').notNullable().references('id').inTable('memberships').onDelete('CASCADE')
      table.uuid('class_id').notNullable()
      table.primary(['membership_id', 'class_id'])
    })
  }

  async down() {
    this.schema.dropTable('membership_class_accesses')
    this.schema.dropTable('membership_section_accesses')
    this.schema.dropTable('memberships')
    this.schema.dropTable('role_permissions')
    this.schema.dropTable('roles')
    this.schema.dropTable('permissions')
    this.schema.dropTable('schools')
  }
}

