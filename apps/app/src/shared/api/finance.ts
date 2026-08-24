import { mapCashSession, type ApiCashSession } from '~/entities/cash-session/mappers'
import type { CashSession } from '~/entities/cash-session/types'
import { mapFeeType, mapLedgerLine, type ApiFeeType } from '~/entities/fee/mappers'
import type { FeeDiscount, FeeType, LedgerLine } from '~/entities/fee/types'
import { mapPayment, mapReceipt, type ApiPayment } from '~/entities/payment/mappers'
import type { Payment, Receipt } from '~/entities/payment/types'
import { normalizeApiError } from './api-error'
import { tuyau } from './client'

const headers = (schoolId: string) => ({ 'x-school-id': schoolId })

async function request<T>(route: string, options: Record<string, unknown> = {}): Promise<T> {
  try {
    return (await tuyau.request(route as never, options as never)) as T
  } catch (error) {
    throw await normalizeApiError(error)
  }
}

export async function fetchFeeTypes(schoolId: string) {
  const rows = await request<ApiFeeType[]>('fee_types.index', { headers: headers(schoolId) })
  return rows.map(mapFeeType)
}

export async function saveFeeType(
  schoolId: string,
  id: string | null,
  body: Record<string, unknown>,
) {
  const row = await request<ApiFeeType>(id ? 'fee_types.update' : 'fee_types.store', {
    headers: headers(schoolId),
    params: id ? { feeTypeId: id } : undefined,
    body,
  })
  return mapFeeType(row)
}

export const createFeeAssignment = (
  schoolId: string,
  feeTypeId: string,
  body: Record<string, unknown>,
) =>
  request('fee_assignments.store', {
    headers: headers(schoolId),
    params: { feeTypeId },
    body,
  })

export const createFeeSchedule = (
  schoolId: string,
  feeTypeId: string,
  body: Record<string, unknown>,
) =>
  request('fee_schedule_entries.store', {
    headers: headers(schoolId),
    params: { feeTypeId },
    body,
  })

export async function createFeeDiscount(
  schoolId: string,
  feeTypeId: string,
  body: Record<string, unknown>,
) {
  return request<FeeDiscount>('fee_discounts.store', {
    headers: headers(schoolId),
    params: { feeTypeId },
    body,
  })
}

export const grantFeeDiscount = (schoolId: string, discountId: string, studentId: string) =>
  request('fee_discounts.grant', {
    headers: headers(schoolId),
    params: { discountId },
    body: { studentId },
  })

export async function fetchStudentLedger(schoolId: string, studentId: string) {
  const rows = await request<LedgerLine[]>('student_fee_ledger.show', {
    headers: headers(schoolId),
    params: { studentId },
  })
  return rows.map(mapLedgerLine)
}

export async function fetchCashSessions(schoolId: string) {
  const rows = await request<ApiCashSession[]>('cash_sessions.index', {
    headers: headers(schoolId),
  })
  return rows.map(mapCashSession)
}

export async function openCashSession(schoolId: string, body: Record<string, unknown>) {
  return mapCashSession(
    await request<ApiCashSession>('cash_sessions.store', { headers: headers(schoolId), body }),
  )
}

export async function confirmCashSession(schoolId: string, sessionId: string) {
  return mapCashSession(
    await request<ApiCashSession>('cash_sessions.confirm', {
      headers: headers(schoolId),
      params: { sessionId },
    }),
  )
}

export async function closeCashSession(
  schoolId: string,
  sessionId: string,
  body: Record<string, unknown>,
) {
  return mapCashSession(
    await request<ApiCashSession>('cash_sessions.close', {
      headers: headers(schoolId),
      params: { sessionId },
      body,
    }),
  )
}

export async function fetchPayments(schoolId: string, query: Record<string, string> = {}) {
  const rows = await request<ApiPayment[]>('payments.index', {
    headers: headers(schoolId),
    query,
  })
  return rows.map(mapPayment)
}

export async function fetchPayment(schoolId: string, paymentId: string) {
  return mapPayment(
    await request<ApiPayment>('payments.show', {
      headers: headers(schoolId),
      params: { paymentId },
    }),
  )
}

export async function collectPayment(
  schoolId: string,
  sessionId: string,
  body: Record<string, unknown>,
) {
  return mapPayment(
    await request<ApiPayment>('payments.store', {
      headers: headers(schoolId),
      params: { sessionId },
      body,
    }),
  )
}

export async function voidPayment(schoolId: string, paymentId: string, reason: string) {
  return mapPayment(
    await request<ApiPayment>('payments.void', {
      headers: headers(schoolId),
      params: { paymentId },
      body: { reason },
    }),
  )
}

export async function fetchReceipt(schoolId: string, paymentId: string) {
  return mapReceipt(
    await request<Receipt>('payments.receipt', {
      headers: headers(schoolId),
      params: { paymentId },
    }),
  )
}

export type { CashSession, FeeType, Payment }
