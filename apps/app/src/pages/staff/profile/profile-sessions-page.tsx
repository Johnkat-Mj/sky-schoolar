import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'

import { Button } from '@schoolar/ui/jk/button'
import { Card } from '@schoolar/ui/jk/card'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { sessionKeys } from '~/entities/session/query-keys'
import type { ActiveUserSession } from '~/entities/session/types'
import { useRevokeOtherSessions } from '~/features/session/revoke-other-sessions/use-revoke-other-sessions'
import { useRevokeSession } from '~/features/session/revoke-session/use-revoke-session'
import { useI18n } from '~/i18n'
import type { Locale } from '~/i18n/dictionaries'
import { fetchActiveSessions } from '~/shared/api/session'

const localeTags: Record<Locale, string> = {
  fr: 'fr-CD',
  sw: 'sw-CD',
  en: 'en-CD',
  ln: 'ln-CD',
}

export function ProfileSessionsPage() {
  const { locale, t } = useI18n()
  const [success, setSuccess] = useState<string | null>(null)
  const sessionsQuery = useQuery({
    queryKey: sessionKeys.activeSessions(),
    queryFn: fetchActiveSessions,
  })
  const revokeSession = useRevokeSession()
  const revokeOthers = useRevokeOtherSessions()
  const sessions = sessionsQuery.data ?? []
  const otherSessions = sessions.filter(session => !session.isCurrent)
  const mutationError = revokeSession.error ?? revokeOthers.error
  const isMutating = revokeSession.isPending || revokeOthers.isPending

  const refresh = () => {
    setSuccess(null)
    void sessionsQuery.refetch()
  }

  return (
    <Card className="overflow-hidden" size="none">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-background text-fg-muted">
            <span aria-hidden="true" className="iconify ph--monitor" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-fg-title">{t('profileSessions.title')}</h2>
            <p className="mt-0.5 max-w-2xl text-xs text-fg-muted">
              {t('profileSessions.description')}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            intent="gray"
            size="sm"
            isDisabled={sessionsQuery.isFetching || isMutating}
            onPress={refresh}
          >
            <span aria-hidden="true" className="iconify ph--arrows-clockwise" />
            {t('profileSessions.refresh')}
          </Button>
          {otherSessions.length ? (
            <Button
              variant="outline"
              intent="gray"
              size="sm"
              className="text-destructive"
              isPending={revokeOthers.isPending}
              isDisabled={isMutating}
              onPress={() => {
                setSuccess(null)
                revokeOthers.mutate(undefined, {
                  onSuccess: () => setSuccess(t('profileSessions.othersRevoked')),
                })
              }}
            >
              <span aria-hidden="true" className="iconify ph--sign-out" />
              {t('profileSessions.revokeOthers')}
            </Button>
          ) : null}
        </div>
      </header>

      {success ? <Notice tone="success">{success}</Notice> : null}
      {mutationError ? <Notice tone="danger">{t('profileSessions.mutationError')}</Notice> : null}

      {sessionsQuery.isPending ? (
        <StateMessage icon="ph--spinner-gap animate-spin" value={t('profileSessions.loading')} />
      ) : sessionsQuery.error ? (
        <StateMessage
          icon="ph--warning-circle"
          value={t('profileSessions.error')}
          action={
            <Button variant="outline" intent="gray" size="sm" onPress={refresh}>
              {t('profileSessions.retry')}
            </Button>
          }
        />
      ) : !sessions.length ? (
        <StateMessage icon="ph--monitor-slash" value={t('profileSessions.empty')} />
      ) : (
        <div className="divide-y divide-border">
          {sessions.map(session => (
            <SessionRow
              key={session.id}
              session={session}
              locale={locale}
              pending={revokeSession.isPending && revokeSession.variables === session.sessionId}
              disabled={isMutating}
              onRevoke={() => {
                setSuccess(null)
                revokeSession.mutate(session.sessionId, {
                  onSuccess: () => setSuccess(t('profileSessions.revoked')),
                })
              }}
            />
          ))}
        </div>
      )}
    </Card>
  )
}

function SessionRow({
  session,
  locale,
  pending,
  disabled,
  onRevoke,
}: {
  session: ActiveUserSession
  locale: Locale
  pending: boolean
  disabled: boolean
  onRevoke: () => void
}) {
  const { t } = useI18n()
  const device = session.operatingSystem ?? t('profileSessions.unknownDevice')
  const browser = session.browser ?? t('profileSessions.unknownBrowser')
  const ip = session.ipAddress ?? t('profileSessions.unknownIp')
  const lastSeen = formatDateTime(session.lastSeenAt, locale)
  const expires = formatDateTime(session.expiresAt, locale)

  return (
    <article className="flex flex-wrap items-center gap-3 p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-fg-muted">
        <span
          aria-hidden="true"
          className={`iconify ${session.deviceKind === 'mobile' ? 'ph--device-mobile' : 'ph--laptop'}`}
        />
      </span>
      <div className="min-w-52 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-xs font-semibold text-fg-title">
            {device} · {browser}
          </h3>
          {session.isCurrent ? (
            <StatusBadge tone="success" dot>
              {t('profileSessions.current')}
            </StatusBadge>
          ) : null}
        </div>
        <p className="mt-1 text-[11px] text-fg-muted">{ip}</p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fg-muted">
          <span>{t('profileSessions.lastSeen').replace('{date}', lastSeen)}</span>
          <span>{t('profileSessions.expires').replace('{date}', expires)}</span>
        </div>
      </div>
      {!session.isCurrent ? (
        <Button
          variant="ghost"
          intent="gray"
          size="sm"
          className="text-destructive"
          isPending={pending}
          isDisabled={disabled}
          onPress={onRevoke}
        >
          {t('profileSessions.revoke')}
        </Button>
      ) : null}
    </article>
  )
}

function Notice({ tone, children }: { tone: 'success' | 'danger'; children: ReactNode }) {
  return (
    <p
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`border-b border-border px-4 py-2 text-xs ${tone === 'danger' ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'}`}
    >
      {children}
    </p>
  )
}

function StateMessage({
  icon,
  value,
  action,
}: {
  icon: string
  value: string
  action?: ReactNode
}) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center gap-3 p-6 text-center">
      <span aria-hidden="true" className={`iconify ${icon} text-2xl text-fg-muted`} />
      <p className="text-sm text-fg-muted">{value}</p>
      {action}
    </div>
  )
}

function formatDateTime(value: string, locale: Locale) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(localeTags[locale], {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}
