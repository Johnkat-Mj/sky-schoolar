export interface ApiErrorDetails {
  field?: string
  [key: string]: unknown
}

export class ApiError extends Error {
  readonly code: string
  readonly status: number | null
  readonly details: ApiErrorDetails | null
  readonly requestId: string | null

  constructor({
    code,
    message,
    status = null,
    details = null,
    requestId = null,
  }: {
    code: string
    message: string
    status?: number | null
    details?: ApiErrorDetails | null
    requestId?: string | null
  }) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
    this.requestId = requestId
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null
}

export async function normalizeApiError(error: unknown): Promise<ApiError> {
  if (error instanceof ApiError) return error

  if (error instanceof Response) {
    const payload = await readJson(error)
    const code = readString(payload?.code) ?? `HTTP_${error.status}`
    const message = readString(payload?.message) ?? (error.statusText || 'API request failed')
    const details = isRecord(payload?.details) ? payload.details : null
    const requestId = readString(payload?.requestId) ?? error.headers.get('x-request-id')

    return new ApiError({ code, message, status: error.status, details, requestId })
  }

  if (isRecord(error)) {
    // Tuyau's TuyauHTTPError nests the API's actual JSON error payload
    // (code/message/details/requestId) under `.response`; its own top-level
    // `.message` is a generic "Request failed with status code N" string.
    const payload = isRecord(error.response) ? error.response : error
    const code = readString(payload.code) ?? readString(error.code) ?? 'API_ERROR'
    const message = readString(payload.message) ?? readString(error.message) ?? 'API request failed'
    const status = typeof error.status === 'number' ? error.status : null
    const details = isRecord(payload.details) ? payload.details : null
    const requestId = readString(payload.requestId) ?? readString(error.requestId)

    return new ApiError({ code, message, status, details, requestId })
  }

  return new ApiError({
    code: 'API_ERROR',
    message: error instanceof Error ? error.message : 'API request failed',
  })
}

async function readJson(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const payload = await response.clone().json()
    return isRecord(payload) ? payload : null
  } catch {
    return null
  }
}
