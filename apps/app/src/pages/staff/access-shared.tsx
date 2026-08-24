import type { ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'

import { ApiError } from '~/shared/api/api-error'
import { useI18n } from '~/i18n'
import type { TranslationKey } from '~/i18n/dictionaries'

export function AccessPageHeader({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-4 py-5 lg:px-6">
      <div>
        <h1 className="text-xl font-semibold text-fg-title">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-fg-muted">{description}</p>
      </div>
      {action}
    </header>
  )
}

export function QueryState({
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
      <div className="flex min-h-52 items-center justify-center text-sm text-fg-muted">
        <span aria-hidden="true" className="iconify ph--spinner-gap mr-2 animate-spin" />
        {t('access.loading')}
      </div>
    )
  }
  if (error) {
    const key = error instanceof ApiError ? error.code : 'API_ERROR'
    return (
      <div className="m-4 rounded-ui border border-destructive/20 bg-destructive/10 p-4 lg:m-6">
        <p className="text-sm font-semibold text-destructive">{t('access.error.title')}</p>
        <p className="mt-1 text-xs text-destructive">{errorMessage(key, t)}</p>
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

export function MutationNotice({
  error,
  success,
}: {
  error: Error | null
  success?: string | null
}) {
  const { t } = useI18n()
  if (!error && !success) return null
  const key = error instanceof ApiError ? error.code : 'API_ERROR'
  return (
    <div
      role="status"
      className={`mx-4 mt-4 rounded-ui border px-3 py-2 text-sm lg:mx-6 ${
        error
          ? 'border-destructive/20 bg-destructive/10 text-destructive'
          : 'border-success/20 bg-success/10 text-success'
      }`}
    >
      {error ? errorMessage(key, t) : success}
    </div>
  )
}

function errorMessage(code: string, t: (key: TranslationKey) => string) {
  const known: Record<string, TranslationKey> = {
    RBAC_MEMBERSHIP_ALREADY_EXISTS: 'access.error.memberExists',
    RBAC_LAST_OWNER_FORBIDDEN: 'access.error.lastOwner',
    RBAC_ROLE_KEY_TAKEN: 'access.error.roleKeyTaken',
    RBAC_SYSTEM_ROLE_DELETE_FORBIDDEN: 'access.error.systemRole',
    AUTH_PERMISSION_DENIED: 'access.error.forbidden',
    HTTP_403: 'access.error.forbidden',
    HTTP_422: 'access.error.validation',
  }
  return t(known[code] ?? 'access.error.generic')
}
