import assert from 'node:assert/strict'
import { test } from 'node:test'
import { enrollmentKeys } from './query-keys.ts'

void test('enrollment list keys isolate URL and server pagination', () => {
  assert.notDeepEqual(
    enrollmentKeys.list('school-1', { page: 1 }),
    enrollmentKeys.list('school-1', { page: 2 }),
  )
})

void test('public tracking keys include both security factors', () => {
  assert.notDeepEqual(
    enrollmentKeys.publicTracking('ref', '111111'),
    enrollmentKeys.publicTracking('ref', '222222'),
  )
})
