import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import ApiException from '#core/exceptions/api_exception'
import Payment from '#app/payments/models/payment'
import PaymentTender from '#app/payments/models/payment_tender'
import PaymentAllocation from '#app/payments/models/payment_allocation'
import Student from '#app/students/models/student'
import FeeScheduleEntry from '#app/billing/models/fee_schedule_entry'
import School from '#app/tenancy/models/school'
import SchoolReceiptSetting from '#app/settings/models/school_receipt_setting'
import CashService from '#app/cash/services/cash_service'
import SettingsService from '#app/settings/services/settings_service'
import AuditService from '#app/audit/services/audit_service'

interface CurrencyRow {
  code: string
  decimals: number
  rate_to_base: string
}

export default class PaymentsService {
  private audit = new AuditService()
  private cash = new CashService()
  private settings = new SettingsService()

  async listPayments(
    schoolId: string,
    filters: { studentId?: string; cashSessionId?: string } = {},
  ) {
    const query = Payment.query()
      .where('schoolId', schoolId)
      .preload('tenders')
      .preload('allocations')
      .orderBy('createdAt', 'desc')
    if (filters.studentId) query.where('studentId', filters.studentId)
    if (filters.cashSessionId) query.where('cashSessionId', filters.cashSessionId)
    return query
  }

  async getPayment(schoolId: string, paymentId: string) {
    const payment = await Payment.query()
      .where('schoolId', schoolId)
      .where('id', paymentId)
      .preload('tenders')
      .preload('allocations')
      .first()
    if (!payment) {
      throw new ApiException('The requested payment does not exist in this school.', {
        code: 'PAYMENT_NOT_FOUND',
        details: { paymentId },
      })
    }
    return payment
  }

  async getReceipt(schoolId: string, paymentId: string) {
    const payment = await this.getPayment(schoolId, paymentId)
    const [school, receipt, receiptStudent] = await Promise.all([
      School.query().where('id', schoolId).firstOrFail(),
      this.settings.getReceiptSettings(schoolId),
      Student.query().where('schoolId', schoolId).where('id', payment.studentId).firstOrFail(),
    ])
    const totalTenderedMinor = payment.tenders.reduce(
      (sum, tender) => sum + tender.convertedAmountMinor,
      0,
    )
    const totalAllocatedMinor = payment.allocations.reduce(
      (sum, allocation) => sum + allocation.amountMinor,
      0,
    )

    return {
      paymentId: payment.id,
      receiptNumber: payment.receiptNumber,
      status: payment.status,
      issuedAt: payment.createdAt,
      school: {
        name: school.name,
        legalName: school.legalName,
        address: school.address,
        phone: school.phone,
        baseCurrency: school.baseCurrency,
      },
      student: {
        id: receiptStudent.id,
        matricule: receiptStudent.matricule,
        fullName: `${receiptStudent.firstName} ${receiptStudent.lastName}`,
      },
      totals: {
        tenderedMinor: totalTenderedMinor,
        allocatedMinor: totalAllocatedMinor,
        changeMinor: totalTenderedMinor - totalAllocatedMinor,
      },
      tenders: payment.tenders.map(tender => ({
        currency: tender.currency,
        receivedAmountMinor: tender.receivedAmountMinor,
        exchangeRateToBase: tender.exchangeRateToBase,
        convertedAmountMinor: tender.convertedAmountMinor,
      })),
      allocations: payment.allocations.map(allocation => ({
        feeScheduleEntryId: allocation.feeScheduleEntryId,
        amountMinor: allocation.amountMinor,
      })),
      presentation: {
        format: receipt.format,
        style: receipt.style,
        header: receipt.header,
        footer: receipt.footer,
        showLogo: receipt.showLogo,
        showQr: receipt.showQr,
        qrPosition: receipt.qrPosition,
        showCashier: receipt.showCashier,
        showBalance: receipt.showBalance,
        duplicateCopies: receipt.duplicateCopies,
        paperWidth: receipt.paperWidth,
      },
    }
  }

  /**
   * Follows the flow from docs/work-plan/03-architecture-backend.md §7:
   * lock the session, verify the cashier, freeze exchange rates, allocate
   * the receipt number under lock, then write payment + tenders +
   * allocations + audit in one transaction. An `idempotencyKey` short-
   * circuits a client retry into returning the original payment instead of
   * charging twice.
   */
  async createPayment(
    schoolId: string,
    cashSessionId: string,
    payload: Record<string, any>,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const session = await this.cash.lockSessionOrFail(schoolId, cashSessionId, trx)

      if (session.status !== 'open') {
        throw new ApiException(
          `Cannot collect a payment on a session that is "${session.status}".`,
          {
            code: 'CASH_SESSION_NOT_CONFIRMED',
            details: { sessionId: cashSessionId, status: session.status },
          },
        )
      }
      if (session.cashierUserId !== actorUserId) {
        throw new ApiException('Only the assigned cashier can collect on this session.', {
          code: 'CASH_SESSION_WRONG_CASHIER',
          details: { sessionId: cashSessionId },
        })
      }

      if (payload.idempotencyKey) {
        const existing = await Payment.query({ client: trx })
          .where('schoolId', schoolId)
          .where('idempotencyKey', payload.idempotencyKey)
          .preload('tenders')
          .preload('allocations')
          .first()
        if (existing) return existing
      }

      const student = await Student.query({ client: trx })
        .where('schoolId', schoolId)
        .where('id', payload.studentId)
        .first()
      if (!student) {
        throw new ApiException('The requested student does not exist in this school.', {
          code: 'STUDENT_NOT_FOUND',
          details: { studentId: payload.studentId },
        })
      }

      await this.settings.ensureBaseCurrency(schoolId, trx)
      const school = await School.query({ client: trx }).where('id', schoolId).firstOrFail()
      const baseCurrency = (await trx
        .from('currencies')
        .where('school_id', schoolId)
        .where('code', school.baseCurrency)
        .first()) as CurrencyRow

      let totalTenderedMinor = 0
      const tenderRows: Array<{
        currency: string
        receivedAmountMinor: number
        exchangeRateToBase: number
        convertedAmountMinor: number
      }> = []
      for (const tender of payload.tenders) {
        const currency = (await trx
          .from('currencies')
          .where('school_id', schoolId)
          .where('code', tender.currency)
          .where('enabled', true)
          .first()) as CurrencyRow | null
        if (!currency) {
          throw new ApiException('This currency is not configured for this school.', {
            code: 'PAYMENT_TENDER_CURRENCY_UNKNOWN',
            details: { currency: tender.currency },
          })
        }

        const rateToBase = Number(currency.rate_to_base)
        const convertedAmountMinor = Math.round(
          (tender.receivedAmountMinor * 10 ** baseCurrency.decimals) /
            (10 ** currency.decimals * rateToBase),
        )
        totalTenderedMinor += convertedAmountMinor
        tenderRows.push({
          currency: tender.currency,
          receivedAmountMinor: tender.receivedAmountMinor,
          exchangeRateToBase: rateToBase,
          convertedAmountMinor,
        })
      }

      let totalAllocatedMinor = 0
      for (const allocation of payload.allocations) {
        const entry = await FeeScheduleEntry.query({ client: trx })
          .where('schoolId', schoolId)
          .where('id', allocation.feeScheduleEntryId)
          .first()
        if (!entry) {
          throw new ApiException('The requested schedule entry does not exist in this school.', {
            code: 'FEE_SCHEDULE_ENTRY_NOT_FOUND',
            details: { feeScheduleEntryId: allocation.feeScheduleEntryId },
          })
        }
        totalAllocatedMinor += allocation.amountMinor
      }

      if (totalAllocatedMinor > totalTenderedMinor) {
        throw new ApiException('Allocations cannot exceed the tendered amount.', {
          code: 'PAYMENT_ALLOCATION_EXCEEDS_TENDERED',
          details: { totalAllocatedMinor, totalTenderedMinor },
        })
      }

      const receiptNumber = await this.allocateReceiptNumber(schoolId, trx)

      const payment = new Payment()
      payment.useTransaction(trx)
      payment.merge({
        schoolId,
        cashSessionId,
        studentId: payload.studentId,
        receiptNumber,
        status: 'completed',
        idempotencyKey: payload.idempotencyKey ?? null,
      })
      await payment.save()

      for (const tenderRow of tenderRows) {
        const tender = new PaymentTender()
        tender.useTransaction(trx)
        tender.merge({ schoolId, paymentId: payment.id, ...tenderRow })
        await tender.save()
      }

      for (const allocation of payload.allocations) {
        const paymentAllocation = new PaymentAllocation()
        paymentAllocation.useTransaction(trx)
        paymentAllocation.merge({
          schoolId,
          paymentId: payment.id,
          feeScheduleEntryId: allocation.feeScheduleEntryId,
          amountMinor: allocation.amountMinor,
        })
        await paymentAllocation.save()
      }

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'payments.payment.collected',
          entityType: 'payment',
          entityId: payment.id,
          after: {
            receiptNumber,
            studentId: payload.studentId,
            totalTenderedMinor,
            totalAllocatedMinor,
          },
        },
        trx,
      )

      await payment.load('tenders')
      await payment.load('allocations')
      return payment
    })
  }

  /**
   * Financial records are never deleted (docs/work-plan/03-architecture-backend.md
   * §7): voiding sets `status` and keeps every tender/allocation as history.
   */
  async voidPayment(
    schoolId: string,
    paymentId: string,
    reason: string,
    actorUserId?: string | null,
  ) {
    return db.transaction(async trx => {
      const payment = await Payment.query({ client: trx })
        .where('schoolId', schoolId)
        .where('id', paymentId)
        .first()
      if (!payment) {
        throw new ApiException('The requested payment does not exist in this school.', {
          code: 'PAYMENT_NOT_FOUND',
          details: { paymentId },
        })
      }
      if (payment.status === 'voided') {
        throw new ApiException('This payment is already voided.', {
          code: 'PAYMENT_ALREADY_VOIDED',
          details: { paymentId },
        })
      }

      const before = { status: payment.status }
      payment.useTransaction(trx)
      payment.status = 'voided'
      payment.voidReason = reason
      await payment.save()

      await this.audit.record(
        {
          schoolId,
          actorUserId,
          action: 'payments.payment.voided',
          entityType: 'payment',
          entityId: payment.id,
          before,
          after: { status: payment.status, voidReason: reason },
        },
        trx,
      )

      await payment.load('tenders')
      await payment.load('allocations')
      return payment
    })
  }

  private async allocateReceiptNumber(schoolId: string, trx: TransactionClientContract) {
    await this.settings.getReceiptSettings(schoolId)

    const settings = await SchoolReceiptSetting.query({ client: trx })
      .where('schoolId', schoolId)
      .forUpdate()
      .firstOrFail()

    const year = DateTime.utc().year
    const sequence = String(settings.nextNumber).padStart(6, '0')
    const receiptNumber = `${settings.prefix}-${year}-${sequence}`

    settings.useTransaction(trx)
    settings.nextNumber += 1
    await settings.save()

    return receiptNumber
  }
}
