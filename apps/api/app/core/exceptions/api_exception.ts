import { Exception } from '@adonisjs/core/exceptions'
import { apiErrorCodes, type ApiErrorCode } from '#core/exceptions/error_codes'

interface ApiExceptionOptions {
  code: ApiErrorCode
  /**
   * Defaults to the status registered for the code in the catalogue.
   */
  status?: number
  details?: Record<string, unknown>
}

export default class ApiException extends Exception {
  declare code: ApiErrorCode
  readonly details: Record<string, unknown>

  constructor(message: string, options: ApiExceptionOptions) {
    super(message, {
      code: options.code,
      status: options.status ?? apiErrorCodes[options.code],
    })
    this.details = options.details ?? {}
  }
}
