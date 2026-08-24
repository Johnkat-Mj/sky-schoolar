import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cashSessionKeys } from '~/entities/cash-session/query-keys'
import { feeKeys } from '~/entities/fee/query-keys'
import { paymentKeys } from '~/entities/payment/query-keys'
import {
  closeCashSession,
  collectPayment,
  confirmCashSession,
  createFeeAssignment,
  createFeeDiscount,
  createFeeSchedule,
  grantFeeDiscount,
  openCashSession,
  saveFeeType,
  voidPayment,
} from '~/shared/api/finance'

export function useSaveFeeType(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string | null; body: Record<string, unknown> }) =>
      saveFeeType(schoolId, id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: feeKeys.bySchool(schoolId) }),
  })
}

export function useConfigureFee(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      kind,
      feeTypeId,
      body,
    }: {
      kind: 'assignment' | 'schedule'
      feeTypeId: string
      body: Record<string, unknown>
    }) =>
      kind === 'assignment'
        ? createFeeAssignment(schoolId, feeTypeId, body)
        : createFeeSchedule(schoolId, feeTypeId, body),
    onSuccess: () => client.invalidateQueries({ queryKey: feeKeys.bySchool(schoolId) }),
  })
}

export function useGrantDiscount(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async ({
      feeTypeId,
      studentId,
      name,
      kind,
      value,
    }: {
      feeTypeId: string
      studentId: string
      name: string
      kind: 'percentage' | 'fixed'
      value: number
    }) => {
      const discount = await createFeeDiscount(schoolId, feeTypeId, { name, kind, value })
      await grantFeeDiscount(schoolId, discount.id, studentId)
      return discount
    },
    onSuccess: () => client.invalidateQueries({ queryKey: feeKeys.bySchool(schoolId) }),
  })
}

export function useCashSessionMutation(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      action,
      sessionId,
      body,
    }: {
      action: 'open' | 'confirm' | 'close'
      sessionId?: string
      body?: Record<string, unknown>
    }) => {
      if (action === 'open') return openCashSession(schoolId, body ?? {})
      if (action === 'confirm') return confirmCashSession(schoolId, sessionId!)
      return closeCashSession(schoolId, sessionId!, body ?? {})
    },
    onSuccess: () => client.invalidateQueries({ queryKey: cashSessionKeys.bySchool(schoolId) }),
  })
}

export function useCollectPayment(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ sessionId, body }: { sessionId: string; body: Record<string, unknown> }) =>
      collectPayment(schoolId, sessionId, body),
    onSuccess: payment => {
      void client.invalidateQueries({ queryKey: paymentKeys.bySchool(schoolId) })
      void client.invalidateQueries({ queryKey: feeKeys.ledger(schoolId, payment.studentId) })
      void client.invalidateQueries({ queryKey: feeKeys.overdue(schoolId) })
    },
  })
}

export function useVoidPayment(schoolId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason: string }) =>
      voidPayment(schoolId, paymentId, reason),
    onSuccess: payment => {
      void client.invalidateQueries({ queryKey: paymentKeys.bySchool(schoolId) })
      void client.invalidateQueries({ queryKey: feeKeys.ledger(schoolId, payment.studentId) })
    },
  })
}
