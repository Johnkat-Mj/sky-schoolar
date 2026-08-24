import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('schools', table => {
      table.string('registration_number').nullable()
      table.string('secondary_phone').nullable()
      table.string('province').nullable()
      table.string('website').nullable()
      table.string('default_locale').notNullable().defaultTo('fr')
    })
    this.schema.raw(`
      alter table schools
        add constraint schools_default_locale_check
        check (default_locale in ('fr', 'en', 'sw', 'ln'))
    `)

    this.schema.createTable('school_branding_settings', table => {
      table.uuid('id').primary().notNullable()
      table
        .uuid('school_id')
        .notNullable()
        .unique()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.string('primary_color').notNullable().defaultTo('#465FFF')
      table.string('accent_color').notNullable().defaultTo('#F59E0B')
      table.string('radius').notNullable().defaultTo('soft')
      table.string('font_family').notNullable().defaultTo('Inter')
      table.string('portal_welcome').nullable()
      table.string('domain').nullable()
      table.string('domain_status').notNullable().defaultTo('pending')
      table.string('logo_url').nullable()
      table.timestamp('logo_updated_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(`radius in ('none', 'compact', 'soft', 'rounded')`, [], 'school_branding_settings_radius_check')
      table.check(`domain_status in ('verified', 'pending')`, [], 'school_branding_settings_domain_status_check')
    })

    this.schema.createTable('school_receipt_settings', table => {
      table.uuid('id').primary().notNullable()
      table
        .uuid('school_id')
        .notNullable()
        .unique()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table.string('format').notNullable().defaultTo('compact')
      table.string('style').notNullable().defaultTo('modern')
      table.string('prefix').notNullable().defaultTo('REC')
      table.string('number_pattern').notNullable().defaultTo('{PREFIX}-{YEAR}-{SCHOOL}-{DEVICE}-{SEQ}')
      table.integer('next_number').notNullable().defaultTo(1)
      table.string('header').nullable()
      table.string('footer').nullable()
      table.boolean('show_logo').notNullable().defaultTo(true)
      table.boolean('show_qr').notNullable().defaultTo(true)
      table.string('qr_position').notNullable().defaultTo('right')
      table.boolean('show_cashier').notNullable().defaultTo(true)
      table.boolean('show_balance').notNullable().defaultTo(true)
      table.integer('duplicate_copies').notNullable().defaultTo(1)
      table.string('paper_width').notNullable().defaultTo('80mm')
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(`format in ('compact', 'a5', 'a4')`, [], 'school_receipt_settings_format_check')
      table.check(`style in ('classic', 'modern', 'minimal')`, [], 'school_receipt_settings_style_check')
      table.check(`qr_position in ('right', 'bottom')`, [], 'school_receipt_settings_qr_position_check')
      table.check(`paper_width in ('80mm', 'a5', 'a4')`, [], 'school_receipt_settings_paper_width_check')
      table.check('next_number > 0', [], 'school_receipt_settings_next_number_check')
      table.check('duplicate_copies between 1 and 5', [], 'school_receipt_settings_duplicate_copies_check')
    })

    this.schema.createTable('currencies', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.string('code', 3).notNullable()
      table.string('name').notNullable()
      table.string('symbol').notNullable()
      table.boolean('enabled').notNullable().defaultTo(true)
      table.boolean('is_base').notNullable().defaultTo(false)
      table.decimal('rate_to_base', 18, 6).notNullable().defaultTo(1)
      table.integer('decimals').notNullable().defaultTo(2)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.unique(['school_id', 'code'])
      table.check('decimals between 0 and 6', [], 'currencies_decimals_check')
      table.check('rate_to_base > 0', [], 'currencies_rate_to_base_check')
    })
    this.schema.raw(`
      create unique index currencies_one_base_per_school
        on currencies (school_id)
        where is_base = true
    `)

    this.schema.createTable('financial_accounts', table => {
      table.uuid('id').primary().notNullable()
      table.uuid('school_id').notNullable().references('id').inTable('schools').onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('kind').notNullable()
      table.string('currency', 3).notNullable()
      table.string('reference').nullable()
      table.boolean('enabled').notNullable().defaultTo(true)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(`kind in ('cash', 'bank', 'mobile')`, [], 'financial_accounts_kind_check')
    })

    /**
     * `is_default` deliberately does not live on `financial_accounts`: it would
     * duplicate `school_finance_settings.default_account_id` and the two could
     * drift. The API derives `isDefault` per account by comparing ids.
     */
    this.schema.createTable('school_finance_settings', table => {
      table.uuid('id').primary().notNullable()
      table
        .uuid('school_id')
        .notNullable()
        .unique()
        .references('id')
        .inTable('schools')
        .onDelete('CASCADE')
      table
        .uuid('default_account_id')
        .nullable()
        .references('id')
        .inTable('financial_accounts')
        .onDelete('SET NULL')
      table.boolean('allow_multi_currency').notNullable().defaultTo(true)
      table.boolean('allow_partial_payments').notNullable().defaultTo(true)
      table.boolean('require_payment_reference').notNullable().defaultTo(false)
      table.boolean('auto_allocate_oldest').notNullable().defaultTo(true)
      table.string('cash_rounding').notNullable().defaultTo('none')
      table.boolean('day_close_required').notNullable().defaultTo(false)
      table.specificType('accepted_methods', 'text[]').notNullable().defaultTo('{cash}')
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.check(`cash_rounding in ('none', '50-cdf', '100-cdf')`, [], 'school_finance_settings_cash_rounding_check')
    })
    this.schema.raw(`
      alter table school_finance_settings
        add constraint school_finance_settings_accepted_methods_check
        check (accepted_methods <@ array['cash', 'bank', 'mobile']::text[])
    `)
  }

  async down() {
    this.schema.dropTable('school_finance_settings')
    this.schema.dropTable('financial_accounts')
    this.schema.dropTable('currencies')
    this.schema.dropTable('school_receipt_settings')
    this.schema.dropTable('school_branding_settings')
    this.schema.raw('alter table schools drop constraint schools_default_locale_check')
    this.schema.alterTable('schools', table => {
      table.dropColumn('default_locale')
      table.dropColumn('website')
      table.dropColumn('province')
      table.dropColumn('secondary_phone')
      table.dropColumn('registration_number')
    })
  }
}
