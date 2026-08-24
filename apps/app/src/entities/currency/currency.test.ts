import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mapCurrency } from './mappers.ts'
import { currencyKeys } from './query-keys.ts'

void test('currency mapper exposes the update timestamp for the settings view', () => {
  const currency = mapCurrency({
    id: 'currency-1',
    code: 'CDF',
    name: 'Franc congolais',
    symbol: 'FC',
    enabled: true,
    isBase: false,
    rateToBase: 2850,
    decimals: 0,
    updatedAt: '2026-08-20T00:00:00.000Z',
  })
  assert.equal(currency.lastUpdated, '2026-08-20T00:00:00.000Z')
})

void test('currency query keys isolate schools', () => {
  assert.notDeepEqual(currencyKeys.list('school-a'), currencyKeys.list('school-b'))
})
