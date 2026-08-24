import type { ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import { Card } from '@schoolar/ui/jk/card'
import { Label } from '@schoolar/ui/jk/input'

import { useI18n } from '~/i18n'
import type { TranslationKey } from '~/i18n/dictionaries'
import { ApiError } from '~/shared/api/api-error'

export function ProfileSection({
  title,
  description,
  icon,
  children,
}: {
  title: string
  description: string
  icon: string
  children: ReactNode
}) {
  return (
    <Card size="none" className="overflow-hidden">
      <header className="flex items-start gap-3 border-b border-border p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-background text-fg-muted">
          <span aria-hidden="true" className={`iconify ${icon}`} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-fg-title">{title}</h2>
          <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
        </div>
      </header>
      <div className="p-4">{children}</div>
    </Card>
  )
}

export function Field({
  label,
  description,
  children,
}: {
  label: string
  description?: string
  children: ReactNode
}) {
  return (
    <div>
      <Label className="mb-1.5 text-xs">{label}</Label>
      {children}
      {description ? <p className="mt-1 text-[11px] text-fg-muted">{description}</p> : null}
    </div>
  )
}

export function ProfileQueryState({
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
      <div className="flex min-h-56 items-center justify-center text-sm text-fg-muted">
        <span aria-hidden="true" className="iconify ph--spinner-gap mr-2 animate-spin" />
        {t('profile.real.loading')}
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-ui border border-destructive/20 bg-destructive/10 p-4 text-destructive">
        <p className="text-sm font-semibold">{t('profile.real.errorTitle')}</p>
        <p className="mt-1 text-xs">{profileErrorMessage(error, t)}</p>
        <Button variant="outline" intent="gray" size="sm" className="mt-3" onPress={onRetry}>
          {t('profile.real.retry')}
        </Button>
      </div>
    )
  }

  return children
}

export function ProfileMutationNotice({
  error,
  success,
}: {
  error: Error | null
  success: string | null
}) {
  const { t } = useI18n()
  if (!error && !success) return null

  return (
    <p
      role={error ? 'alert' : 'status'}
      className={`mb-4 rounded-ui border px-3 py-2 text-xs ${
        error
          ? 'border-destructive/20 bg-destructive/10 text-destructive'
          : 'border-success/20 bg-success/10 text-success'
      }`}
    >
      {error ? profileErrorMessage(error, t) : success}
    </p>
  )
}

function profileErrorMessage(error: Error, t: (key: TranslationKey) => string) {
  const code = error instanceof ApiError ? error.code : 'API_ERROR'
  const keys: Record<string, TranslationKey> = {
    AUTH_REQUIRED: 'profile.real.authRequired',
    HTTP_401: 'profile.real.authRequired',
    VALIDATION_FAILED: 'profile.real.validationError',
    HTTP_422: 'profile.real.validationError',
  }
  return t(keys[code] ?? 'profile.real.genericError')
}
