import { test } from 'node:test'
import assert from 'node:assert/strict'

import { ApiError, normalizeApiError } from './api-error.ts'

void test('normalizeApiError keeps normalized API errors intact', async () => {
  const error = new ApiError({
    code: 'ACCESS_DENIED',
    message: 'Access denied',
    status: 403,
    requestId: 'req_123',
  })

  const normalized = await normalizeApiError(error)
  assert.equal(normalized, error)
})

void test('normalizeApiError normalizes JSON HTTP responses', async () => {
  const response = new Response(
    JSON.stringify({
      code: 'VALIDATION_ERROR',
      message: 'Invalid payload',
      details: { field: 'email' },
      requestId: 'req_456',
    }),
    { status: 422, statusText: 'Unprocessable Content' },
  )

  const error = await normalizeApiError(response)

  assert.equal(error.code, 'VALIDATION_ERROR')
  assert.equal(error.message, 'Invalid payload')
  assert.equal(error.status, 422)
  assert.deepEqual(error.details, { field: 'email' })
  assert.equal(error.requestId, 'req_456')
})

void test('normalizeApiError unwraps a Tuyau HTTP error into its nested API payload', async () => {
  // Tuyau's TuyauHTTPError exposes a generic top-level `.message` ("Request
  // failed with status code 404: GET /x") and nests the real API JSON body
  // (code/message/details/requestId) under `.response`.
  const tuyauError = {
    name: 'TuyauHTTPError',
    kind: 'http',
    status: 404,
    message: 'Request failed with status code 404: GET /public/enrollment-options',
    response: {
      code: 'PUBLIC_SCHOOL_NOT_FOUND',
      message: 'This school is not available for public enrollment.',
      details: {},
      requestId: 'req_789',
    },
  }

  const error = await normalizeApiError(tuyauError)

  assert.equal(error.code, 'PUBLIC_SCHOOL_NOT_FOUND')
  assert.equal(error.message, 'This school is not available for public enrollment.')
  assert.equal(error.status, 404)
  assert.equal(error.requestId, 'req_789')
})
