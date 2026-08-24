import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { defaultBrandingPaletteId, getBrandingPalette } from '@schoolar/shared'
import ApiException from '#core/exceptions/api_exception'
import School from '#app/tenancy/models/school'
import SchoolBrandingSetting from '#app/settings/models/school_branding_setting'
import SchoolReceiptSetting from '#app/settings/models/school_receipt_setting'
import SchoolFinanceSetting, {
  type PaymentMethod,
} from '#app/settings/models/school_finance_setting'
import Currency from '#app/settings/models/currency'
import FinancialAccount from '#app/settings/models/financial_account'
import AuditService from '#app/audit/services/audit_service'

const PG_UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false

  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

/**
 * Lucid only returns the primary key from an insert (not `returning('*')`), so
 * a row created through `firstOrCreate` never gets its DB column defaults back
 * on the in-memory instance. Mirroring the migration's defaults here keeps a
 * freshly created row correct without an extra round trip to reload it.
 */
const BRANDING_DEFAULTS = {
  paletteId: defaultBrandingPaletteId,
  primaryColor: getBrandingPalette(defaultBrandingPaletteId).primaryColor,
  accentColor: getBrandingPalette(defaultBrandingPaletteId).accentColor,
  radius: 'soft' as const,
  fontFamily: 'Inter',
  domainStatus: 'pending' as const,
}
const RECEIPT_DEFAULTS = {
  format: 'compact' as const,
  style: 'modern' as const,
  prefix: 'REC',
  numberPattern: '{PREFIX}-{YEAR}-{SCHOOL}-{DEVICE}-{SEQ}',
  nextNumber: 1,
  showLogo: true,
  showQr: true,
  qrPosition: 'right' as const,
  showCashier: true,
  showBalance: true,
  duplicateCopies: 1,
  paperWidth: '80mm' as const,
}
const FINANCE_DEFAULTS = {
  allowMultiCurrency: true,
  allowPartialPayments: true,
  requirePaymentReference: false,
  autoAllocateOldest: true,
  cashRounding: 'none' as const,
  dayCloseRequired: false,
  acceptedMethods: ['cash'] as PaymentMethod[],
}

export default class SettingsService {
  private audit = new AuditService()

  async getIdentity(schoolId: string) {
    return School.findOrFail(schoolId)
  }

  async updateIdentity(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const school = await School.findOrFail(schoolId)
    const before = this.identitySnapshot(school)

    school.merge(payload)
    await school.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'settings.identity.updated',
      entityType: 'school',
      entityId: school.id,
      before,
      after: this.identitySnapshot(school),
    })

    return school
  }

  private identitySnapshot(school: School) {
    return {
      name: school.name,
      legalName: school.legalName,
      code: school.code,
      registrationNumber: school.registrationNumber,
      email: school.email,
      phone: school.phone,
      secondaryPhone: school.secondaryPhone,
      address: school.address,
      city: school.city,
      province: school.province,
      country: school.country,
      website: school.website,
      timezone: school.timezone,
      defaultLocale: school.defaultLocale,
    }
  }

  private async getOrCreateBranding(schoolId: string, trx?: TransactionClientContract) {
    return SchoolBrandingSetting.firstOrCreate(
      { schoolId },
      BRANDING_DEFAULTS,
      trx ? { client: trx } : undefined,
    )
  }

  async getBranding(schoolId: string) {
    return this.getOrCreateBranding(schoolId)
  }

  async updateBranding(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const branding = await this.getOrCreateBranding(schoolId)
    const before = branding.toJSON()

    // The palette is the only color input a client can send: never trust
    // arbitrary hex, always resolve it to the catalogue's own values.
    const resolvedPayload =
      typeof payload.paletteId === 'string'
        ? {
            ...payload,
            primaryColor: getBrandingPalette(payload.paletteId).primaryColor,
            accentColor: getBrandingPalette(payload.paletteId).accentColor,
          }
        : payload

    branding.merge(resolvedPayload)
    await branding.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'settings.branding.updated',
      entityType: 'school_branding_setting',
      entityId: branding.id,
      before,
      after: branding.toJSON(),
    })

    return branding
  }

  private async getOrCreateReceiptSettings(schoolId: string, trx?: TransactionClientContract) {
    return SchoolReceiptSetting.firstOrCreate(
      { schoolId },
      RECEIPT_DEFAULTS,
      trx ? { client: trx } : undefined,
    )
  }

  async getReceiptSettings(schoolId: string) {
    return this.getOrCreateReceiptSettings(schoolId)
  }

  async updateReceiptSettings(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const receipt = await this.getOrCreateReceiptSettings(schoolId)
    const before = receipt.toJSON()

    receipt.merge(payload)
    await receipt.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'settings.receipts.updated',
      entityType: 'school_receipt_setting',
      entityId: receipt.id,
      before,
      after: receipt.toJSON(),
    })

    return receipt
  }

  private async getOrCreateFinanceSettings(schoolId: string, trx?: TransactionClientContract) {
    return SchoolFinanceSetting.firstOrCreate(
      { schoolId },
      FINANCE_DEFAULTS,
      trx ? { client: trx } : undefined,
    )
  }

  async getFinanceSettings(schoolId: string) {
    return this.getOrCreateFinanceSettings(schoolId)
  }

  async updateFinanceSettings(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const finance = await this.getOrCreateFinanceSettings(schoolId, trx)
      const before = finance.toJSON()

      const defaultAccountId =
        payload.defaultAccountId === undefined
          ? finance.defaultAccountId
          : await this.resolveAccountId(schoolId, payload.defaultAccountId, trx)

      finance.useTransaction(trx)
      finance.merge({ ...payload, defaultAccountId })
      await finance.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'settings.finance.updated',
          entityType: 'school_finance_setting',
          entityId: finance.id,
          before,
          after: finance.toJSON(),
        },
        trx,
      )

      return finance
    })
  }

  /**
   * `defaultAccountId` is attacker controlled, so it is re-checked inside the
   * active tenant before being trusted, mirroring `RbacService.resolveRoleId`.
   */
  private async resolveAccountId(
    schoolId: string,
    accountId: string | null,
    trx: TransactionClientContract,
  ) {
    if (!accountId) return null

    const account = await FinancialAccount.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', accountId)
      .first()

    if (!account) {
      throw new ApiException('The default account does not exist in this school.', {
        code: 'SETTINGS_DEFAULT_ACCOUNT_NOT_IN_SCHOOL',
        details: { accountId },
      })
    }

    return account.id
  }

  async listCurrencies(schoolId: string) {
    await this.ensureBaseCurrency(schoolId)
    return Currency.query()
      .where('schoolId', schoolId)
      .orderBy('isBase', 'desc')
      .orderBy('code', 'asc')
  }

  /**
   * The base currency is provisioned lazily rather than at school creation so
   * `RbacService.createSchoolForOwner` stays untouched by this lot. Called
   * before anything that needs to trust the currency catalogue (listing it,
   * validating a financial account's currency, or validating a fee type's
   * currency in the billing module) so no caller depends on another having
   * run first. Public: other modules downstream of `settings` in the
   * dependency order (billing, ...) call it directly rather than duplicating
   * the provisioning logic.
   */
  async ensureBaseCurrency(schoolId: string, trx?: TransactionClientContract) {
    const school = await School.query({ client: trx }).where('id', schoolId).firstOrFail()
    await Currency.firstOrCreate(
      { schoolId, code: school.baseCurrency },
      {
        name: school.baseCurrency,
        symbol: school.baseCurrency,
        enabled: true,
        isBase: true,
        rateToBase: 1,
        decimals: 2,
      },
      trx ? { client: trx } : undefined,
    )
  }

  async createCurrency(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    try {
      return await db.transaction(async trx => {
        const currency = new Currency()
        currency.useTransaction(trx)
        currency.merge({
          schoolId,
          code: payload.code,
          name: payload.name,
          symbol: payload.symbol,
          enabled: payload.enabled ?? true,
          isBase: false,
          rateToBase: payload.rateToBase,
          decimals: payload.decimals ?? 2,
        })
        await currency.save()

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'settings.currency.created',
            entityType: 'currency',
            entityId: currency.id,
            after: currency.toJSON(),
          },
          trx,
        )

        return currency
      })
    } catch (error) {
      if (isUniqueViolation(error, 'currencies_school_id_code_unique')) {
        throw new ApiException('This currency is already configured for this school.', {
          code: 'SETTINGS_CURRENCY_CODE_TAKEN',
          details: { code: payload.code },
        })
      }
      throw error
    }
  }

  async updateCurrency(
    schoolId: string,
    currencyId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    const currency = await this.findCurrencyOrFail(schoolId, currencyId)

    if (currency.isBase && payload.enabled === false) {
      throw new ApiException('The base currency cannot be disabled.', {
        code: 'SETTINGS_CURRENCY_BASE_IMMUTABLE',
        details: { currencyId },
      })
    }

    const before = currency.toJSON()
    currency.merge(payload)
    await currency.save()

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'settings.currency.updated',
      entityType: 'currency',
      entityId: currency.id,
      before,
      after: currency.toJSON(),
    })

    return currency
  }

  async deleteCurrency(schoolId: string, currencyId: string, actorUserId?: string | null) {
    const currency = await this.findCurrencyOrFail(schoolId, currencyId)

    if (currency.isBase) {
      throw new ApiException('The base currency cannot be removed.', {
        code: 'SETTINGS_CURRENCY_BASE_IMMUTABLE',
        details: { currencyId },
      })
    }

    await this.audit.record({
      schoolId,
      actorUserId,
      action: 'settings.currency.deleted',
      entityType: 'currency',
      entityId: currency.id,
      before: currency.toJSON(),
    })

    await currency.delete()
    return { deleted: true }
  }

  private async findCurrencyOrFail(schoolId: string, currencyId: string) {
    const currency = await Currency.query()
      .where('schoolId', schoolId)
      .where('id', currencyId)
      .first()

    if (!currency) {
      throw new ApiException('The requested currency does not exist in this school.', {
        code: 'SETTINGS_CURRENCY_NOT_FOUND',
        details: { currencyId },
      })
    }

    return currency
  }

  async listFinancialAccounts(schoolId: string) {
    const finance = await this.getOrCreateFinanceSettings(schoolId)
    const accounts = await FinancialAccount.query()
      .where('schoolId', schoolId)
      .orderBy('createdAt', 'asc')

    return { accounts, defaultAccountId: finance.defaultAccountId }
  }

  async createFinancialAccount(
    schoolId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      await this.assertCurrencyKnown(schoolId, payload.currency, trx)

      const account = new FinancialAccount()
      account.useTransaction(trx)
      account.merge({
        schoolId,
        name: payload.name,
        kind: payload.kind,
        currency: payload.currency,
        reference: payload.reference ?? null,
        enabled: payload.enabled ?? true,
      })
      await account.save()

      const finance = await this.getOrCreateFinanceSettings(schoolId, trx)
      let defaultAccountId = finance.defaultAccountId
      if (payload.isDefault || !defaultAccountId) {
        finance.useTransaction(trx)
        finance.defaultAccountId = account.id
        await finance.save()
        defaultAccountId = account.id
      }

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'settings.financial_account.created',
          entityType: 'financial_account',
          entityId: account.id,
          after: account.toJSON(),
        },
        trx,
      )

      return { account, defaultAccountId }
    })
  }

  async updateFinancialAccount(
    schoolId: string,
    accountId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const account = await this.findFinancialAccountOrFail(schoolId, accountId, trx)
      const finance = await this.getOrCreateFinanceSettings(schoolId, trx)

      if (payload.currency && payload.currency !== account.currency) {
        await this.assertCurrencyKnown(schoolId, payload.currency, trx)
      }

      const isDefault = finance.defaultAccountId === account.id
      if (payload.enabled === false && isDefault) {
        throw new ApiException('The default account cannot be disabled.', {
          code: 'SETTINGS_FINANCIAL_ACCOUNT_DEFAULT_FORBIDDEN',
          details: { accountId },
        })
      }

      const before = account.toJSON()
      account.useTransaction(trx)
      const { isDefault: wantsDefault, ...accountPayload } = payload
      account.merge(accountPayload)
      await account.save()

      let defaultAccountId = finance.defaultAccountId
      if (wantsDefault === true) {
        finance.useTransaction(trx)
        finance.defaultAccountId = account.id
        await finance.save()
        defaultAccountId = account.id
      } else if (wantsDefault === false && isDefault) {
        throw new ApiException('A school must keep a default financial account.', {
          code: 'SETTINGS_FINANCIAL_ACCOUNT_DEFAULT_FORBIDDEN',
          details: { accountId },
        })
      }

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'settings.financial_account.updated',
          entityType: 'financial_account',
          entityId: account.id,
          before,
          after: account.toJSON(),
        },
        trx,
      )

      return { account, defaultAccountId }
    })
  }

  async deleteFinancialAccount(schoolId: string, accountId: string, actorUserId?: string | null) {
    return db.transaction(async trx => {
      const account = await this.findFinancialAccountOrFail(schoolId, accountId, trx)
      const finance = await this.getOrCreateFinanceSettings(schoolId, trx)

      if (finance.defaultAccountId === account.id) {
        throw new ApiException('The default financial account cannot be removed.', {
          code: 'SETTINGS_FINANCIAL_ACCOUNT_DEFAULT_FORBIDDEN',
          details: { accountId },
        })
      }

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'settings.financial_account.deleted',
          entityType: 'financial_account',
          entityId: account.id,
          before: account.toJSON(),
        },
        trx,
      )

      account.useTransaction(trx)
      await account.delete()
      return { deleted: true }
    })
  }

  private async assertCurrencyKnown(
    schoolId: string,
    code: string,
    trx: TransactionClientContract,
  ) {
    await this.ensureBaseCurrency(schoolId, trx)

    const currency = await Currency.query({ client: trx })
      .where('schoolId', schoolId)
      .where('code', code)
      .where('enabled', true)
      .first()

    if (!currency) {
      throw new ApiException('This currency is not configured for this school.', {
        code: 'SETTINGS_FINANCIAL_ACCOUNT_CURRENCY_UNKNOWN',
        details: { currency: code },
      })
    }
  }

  private async findFinancialAccountOrFail(
    schoolId: string,
    accountId: string,
    trx?: TransactionClientContract,
  ) {
    const account = await FinancialAccount.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', accountId)
      .first()

    if (!account) {
      throw new ApiException('The requested financial account does not exist in this school.', {
        code: 'SETTINGS_FINANCIAL_ACCOUNT_NOT_FOUND',
        details: { accountId },
      })
    }

    return account
  }
}
