import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mapCashSession } from '../cash-session/mappers.ts'
import { cashSessionKeys } from '../cash-session/query-keys.ts'
import { mapFeeType } from '../fee/mappers.ts'
import { feeKeys } from '../fee/query-keys.ts'
import { mapPayment } from './mappers.ts'
import { paymentKeys } from './query-keys.ts'

void test('finance mappers normalize unloaded relations', () => {
  assert.deepEqual(mapFeeType({ id: 'f', code: 'F', name: 'Fee' } as never).schedule, [])
  assert.deepEqual(mapCashSession({ id: 'c' } as never).funds, [])
  assert.deepEqual(mapPayment({ id: 'p' } as never).allocations, [])
})

void test('finance query keys are tenant-aware', () => {
  assert.notDeepEqual(feeKeys.list('school-a'), feeKeys.list('school-b'))
  assert.notDeepEqual(cashSessionKeys.list('school-a'), cashSessionKeys.list('school-b'))
  assert.notDeepEqual(
    paymentKeys.receipt('school-a', 'payment-1'),
    paymentKeys.receipt('school-b', 'payment-1'),
  )
})
