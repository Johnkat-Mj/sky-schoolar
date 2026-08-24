import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('cash_sessions', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table
        .uuid('financial_account_id')
        .notNullable()
        .references('id')
        .inTable('financial_accounts')
        .onDelete('CASCADE')
      table.uuid('cashier_user_id').notNullable().references('id').inTable('users').onDelete('RESTRICT')
      table.uuid('opened_by_user_id').notNullable().references('id').inTable('users').onDelete('RESTRICT')
      table.string('status').notNullable().defaultTo('pending_confirmation')
      table.timestamp('confirmed_at').nullable()
      table.timestamp('closed_at').nullable()
      table.string('note').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(
        `status in ('pending_confirmation', 'open', 'closed')`,
        [],
        'cash_sessions_status_check',
      )
    })
    /**
     * A till cannot have two sessions in flight: the previous one must be
     * closed before a new one opens on the same account.
     */
    this.schema.raw(`
      create unique index cash_sessions_one_open_per_account
        on cash_sessions (financial_account_id)
        where status != 'closed'
    `)

    this.schema.createTable('cash_session_funds', table => {
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table
        .uuid('cash_session_id')
        .notNullable()
        .references('id')
        .inTable('cash_sessions')
        .onDelete('CASCADE')
      table.string('currency', 3).notNullable()
      table.bigInteger('expected_amount_minor').notNullable()
      table.bigInteger('physical_amount_minor').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.primary(['cash_session_id', 'currency'])
      table.check('expected_amount_minor >= 0', [], 'cash_session_funds_expected_check')
      table.check(
        'physical_amount_minor is null or physical_amount_minor >= 0',
        [],
        'cash_session_funds_physical_check',
      )
    })

    this.schema.createTable('payments', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table
        .uuid('cash_session_id')
        .notNullable()
        .references('id')
        .inTable('cash_sessions')
        .onDelete('RESTRICT')
      table.uuid('student_id').notNullable().references('id').inTable('students').onDelete('RESTRICT')
      table.string('receipt_number').notNullable()
      table.string('status').notNullable().defaultTo('completed')
      table.string('void_reason').nullable()
      table.string('idempotency_key').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['school_id', 'receipt_number'])
      table.check(`status in ('completed', 'voided')`, [], 'payments_status_check')
    })
    this.schema.raw(`
      create unique index payments_one_per_idempotency_key
        on payments (school_id, idempotency_key)
        where idempotency_key is not null
    `)

    this.schema.createTable('payment_tenders', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('payment_id').notNullable().references('id').inTable('payments').onDelete('CASCADE')
      table.string('currency', 3).notNullable()
      table.bigInteger('received_amount_minor').notNullable()
      table.decimal('exchange_rate_to_base', 18, 6).notNullable()
      table.bigInteger('converted_amount_minor').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check('received_amount_minor > 0', [], 'payment_tenders_received_check')
      table.check('converted_amount_minor > 0', [], 'payment_tenders_converted_check')
      table.check('exchange_rate_to_base > 0', [], 'payment_tenders_rate_check')
    })

    this.schema.createTable('payment_allocations', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.uuid('payment_id').notNullable().references('id').inTable('payments').onDelete('CASCADE')
      table
        .uuid('fee_schedule_entry_id')
        .notNullable()
        .references('id')
        .inTable('fee_schedule_entries')
        .onDelete('RESTRICT')
      table.bigInteger('amount_minor').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check('amount_minor > 0', [], 'payment_allocations_amount_check')
    })
  }

  async down() {
    this.schema.dropTable('payment_allocations')
    this.schema.dropTable('payment_tenders')
    this.schema.dropTable('payments')
    this.schema.dropTable('cash_session_funds')
    this.schema.dropTable('cash_sessions')
  }
}
