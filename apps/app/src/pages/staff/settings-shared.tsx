import type { ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'

import { useI18n } from '~/i18n'
import type { TranslationKey } from '~/i18n/dictionaries'
import { ApiError } from '~/shared/api/api-error'

export function SettingsQueryState({
  isPending,
  error,
  onRetry,
  children,
}: {
  isPending: boolean
  error: Error | null
  onRetry: () => void
  children: ReactNode
}) {
  const { t } = useI18n()
  if (isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-fg-muted">
        <span aria-hidden="true" className="iconify ph--spinner-gap mr-2 animate-spin" />
        {t('school.settings.frame.loading')}
      </div>
    )
  }
  if (error) {
    return (
      <div className="m-6 rounded-ui border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
        <p>{settingsErrorMessage(error, t)}</p>
        <Button
          variant="outline"
          intent="gray"
          size="sm"
          className="mt-3 text-destructive"
          onPress={onRetry}
        >
          {t('access.retry')}
        </Button>
      </div>
    )
  }
  return children
}

export function settingsErrorMessage(error: Error | null, t: (key: TranslationKey) => string) {
  if (!error) return null
  const code = error instanceof ApiError ? error.code : 'API_ERROR'
  const keys: Record<string, TranslationKey> = {
    SETTINGS_BASE_CURRENCY_REQUIRED: 'school.settings.error.baseCurrency',
    SETTINGS_BASE_CURRENCY_PROTECTED: 'school.settings.error.baseCurrency',
    SETTINGS_CURRENCY_ALREADY_EXISTS: 'school.settings.error.currencyExists',
    SETTINGS_DEFAULT_ACCOUNT_REQUIRED: 'school.settings.error.defaultAccount',
    SETTINGS_FINANCIAL_ACCOUNT_DEFAULT_FORBIDDEN: 'school.settings.error.defaultAccount',
    AUTH_PERMISSION_DENIED: 'access.error.forbidden',
    HTTP_403: 'access.error.forbidden',
    HTTP_422: 'access.error.validation',
  }
  return t(keys[code] ?? 'school.settings.error.generic')
}
