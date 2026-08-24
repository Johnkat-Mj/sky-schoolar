import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import ApiException from '#core/exceptions/api_exception'
import CashSession from '#app/cash/models/cash_session'
import CashSessionFund from '#app/cash/models/cash_session_fund'
import FinancialAccount from '#app/settings/models/financial_account'
import Membership from '#app/tenancy/models/membership'
import SettingsService from '#app/settings/services/settings_service'
import AuditService from '#app/audit/services/audit_service'

const PG_UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown, constraint: string) {
  if (typeof error !== 'object' || error === null) return false
  const pgError = error as { code?: unknown; constraint?: unknown }
  return pgError.code === PG_UNIQUE_VIOLATION && pgError.constraint === constraint
}

export default class CashService {
  private audit = new AuditService()
  private settings = new SettingsService()

  async listSessions(schoolId: string) {
    return CashSession.query().where('schoolId', schoolId).preload('funds').orderBy('createdAt', 'desc')
  }

  async openSession(schoolId: string, payload: Record<string, any>, actorUserId?: string | null) {
    try {
      return await db.transaction(async trx => {
        const account = await FinancialAccount.query({ client: trx })
          .where('schoolId', schoolId)
          .where('id', payload.financialAccountId)
          .first()
        if (!account) {
          throw new ApiException('The requested financial account does not exist in this school.', {
            code: 'SETTINGS_FINANCIAL_ACCOUNT_NOT_FOUND',
            details: { financialAccountId: payload.financialAccountId },
          })
        }

        const cashierMembership = await Membership.query({ client: trx })
          .where('schoolId', schoolId)
          .where('userId', payload.cashierUserId)
          .where('status', 'active')
          .first()
        if (!cashierMembership) {
          throw new ApiException('The cashier has no active membership in this school.', {
            code: 'CASH_SESSION_CASHIER_NOT_IN_SCHOOL',
            details: { cashierUserId: payload.cashierUserId },
          })
        }

        for (const fund of payload.openingFunds) {
          await this.assertCurrencyKnown(schoolId, fund.currency, trx)
        }

        const session = new CashSession()
        session.useTransaction(trx)
        session.merge({
          schoolId,
          financialAccountId: payload.financialAccountId,
          cashierUserId: payload.cashierUserId,
          openedByUserId: actorUserId ?? payload.cashierUserId,
          status: 'pending_confirmation',
          note: payload.note ?? null,
        })
        await session.save()

        for (const fund of payload.openingFunds) {
          const sessionFund = new CashSessionFund()
          sessionFund.useTransaction(trx)
          sessionFund.merge({
            schoolId,
            cashSessionId: session.id,
            currency: fund.currency,
            expectedAmountMinor: fund.expectedAmountMinor,
          })
          await sessionFund.save()
        }

        await this.audit.record(
          {
            schoolId,
            actorUserId,
            action: 'cash.session.opened',
            entityType: 'cash_session',
            entityId: session.id,
            after: this.sessionSnapshot(session),
          },
          trx,
        )

        await session.load('funds')
        return session
      })
    } catch (error) {
      if (isUniqueViolation(error, 'cash_sessions_one_open_per_account')) {
        throw new ApiException('This account already has a session in progress.', {
          code: 'CASH_SESSION_ACCOUNT_BUSY',
          details: { financialAccountId: payload.financialAccountId },
        })
      }
      throw error
    }
  }

  async confirmSession(schoolId: string, sessionId: string, actorUserId?: string | null) {
    return db.transaction(async trx => {
      const session = await this.lockSessionOrFail(schoolId, sessionId, trx)

      if (session.cashierUserId !== actorUserId) {
        throw new ApiException('Only the assigned cashier can confirm this session.', {
          code: 'CASH_SESSION_WRONG_CASHIER',
          details: { sessionId },
        })
      }
      if (session.status !== 'pending_confirmation') {
        throw new ApiException(`Cannot confirm a session that is already "${session.status}".`, {
          code:
            session.status === 'open' ? 'CASH_SESSION_ALREADY_CONFIRMED' : 'CASH_SESSION_ALREADY_CLOSED',
          details: { sessionId, status: session.status },
        })
      }

      const before = this.sessionSnapshot(session)
      session.useTransaction(trx)
      session.status = 'open'
      session.confirmedAt = DateTime.utc()
      await session.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'cash.session.confirmed',
          entityType: 'cash_session',
          entityId: session.id,
          before,
          after: this.sessionSnapshot(session),
        },
        trx,
      )

      await session.load('funds')
      return session
    })
  }

  async closeSession(
    schoolId: string,
    sessionId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const session = await this.lockSessionOrFail(schoolId, sessionId, trx)

      if (session.status === 'closed') {
        throw new ApiException('This session is already closed.', {
          code: 'CASH_SESSION_ALREADY_CLOSED',
          details: { sessionId },
        })
      }
      if (session.status === 'pending_confirmation') {
        throw new ApiException('This session must be confirmed before it can be closed.', {
          code: 'CASH_SESSION_NOT_CONFIRMED',
          details: { sessionId },
        })
      }

      const before = this.sessionSnapshot(session)

      for (const count of payload.closingCounts) {
        const fund = await CashSessionFund.query({ client: trx })
          .where('cashSessionId', sessionId)
          .where('currency', count.currency)
          .first()
        if (!fund) {
          throw new ApiException('This currency was not part of the opening funds for this session.', {
            code: 'CASH_SESSION_CURRENCY_UNKNOWN',
            details: { currency: count.currency },
          })
        }
        fund.useTransaction(trx)
        fund.physicalAmountMinor = count.physicalAmountMinor
        await fund.save()
      }

      session.useTransaction(trx)
      session.status = 'closed'
      session.closedAt = DateTime.utc()
      if (payload.note !== undefined) session.note = payload.note
      await session.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'cash.session.closed',
          entityType: 'cash_session',
          entityId: session.id,
          before,
          after: this.sessionSnapshot(session),
        },
        trx,
      )

      await session.load('funds')
      return session
    })
  }

  private async assertCurrencyKnown(schoolId: string, code: string, trx: TransactionClientContract) {
    await this.settings.ensureBaseCurrency(schoolId, trx)
    const currency = await trx
      .from('currencies')
      .where('school_id', schoolId)
      .where('code', code)
      .where('enabled', true)
      .first()
    if (!currency) {
      throw new ApiException('This currency is not configured for this school.', {
        code: 'CASH_SESSION_CURRENCY_UNKNOWN',
        details: { currency: code },
      })
    }
  }

  private sessionSnapshot(session: CashSession) {
    return {
      financialAccountId: session.financialAccountId,
      cashierUserId: session.cashierUserId,
      status: session.status,
    }
  }

  /**
   * Locks the session row for the duration of the caller's transaction: a
   * concurrent confirm/close on the same session must not interleave with
   * this one, and a payment being collected against it must see a
   * consistent status.
   */
  async lockSessionOrFail(schoolId: string, sessionId: string, trx: TransactionClientContract) {
    const session = await CashSession.query({ client: trx })
      .where('schoolId', schoolId)
      .where('id', sessionId)
      .forUpdate()
      .first()

    if (!session) {
      throw new ApiException('The requested cash session does not exist in this school.', {
        code: 'CASH_SESSION_NOT_FOUND',
        details: { sessionId },
      })
    }

    return session
  }
}
