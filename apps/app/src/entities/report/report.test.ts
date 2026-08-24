import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mapCollectionSummary } from './mappers.ts'
import { reportKeys } from './query-keys.ts'

void test('collection report mapper normalizes database aggregate values', () => {
  assert.deepEqual(
    mapCollectionSummary({
      feeTypeId: 'fee-1',
      feeTypeName: 'Tuition',
      currency: 'USD',
      collectedMinor: '12500',
      allocationsCount: '4',
    }),
    {
      feeTypeId: 'fee-1',
      feeTypeName: 'Tuition',
      currency: 'USD',
      collectedMinor: 12500,
      allocationsCount: 4,
    },
  )
})

void test('report query keys isolate schools and collection ranges', () => {
  assert.notDeepEqual(
    reportKeys.collections('school-1', { since: '2026-08-01' }),
    reportKeys.collections('school-2', { since: '2026-08-01' }),
  )
  assert.notDeepEqual(
    reportKeys.collections('school-1', { since: '2026-08-01' }),
    reportKeys.collections('school-1', { since: '2026-09-01' }),
  )
})
