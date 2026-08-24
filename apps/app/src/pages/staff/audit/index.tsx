import { useDeferredValue, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { Button } from '@schoolar/ui/jk/button'
import { Card } from '@schoolar/ui/jk/card'
import { Input } from '@schoolar/ui/jk/input'
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@schoolar/ui/jk/modal'
import {
  Table,
  TableCell,
  TableColumn,
  TableColumns,
  TableRow,
  TableRows,
} from '@schoolar/ui/jk/table'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import { countChangedFields } from '~/entities/audit-log/mappers'
import { auditLogKeys } from '~/entities/audit-log/query-keys'
import type { AuditLog, AuditLogFilters } from '~/entities/audit-log/types'
import { useI18n } from '~/i18n'
import type { Locale } from '~/i18n/dictionaries'
import { fetchAuditLogs } from '~/shared/api/audit'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { useUrlFilter } from '~/shared/lib/use-url-filter'

const localeTags: Record<Locale, string> = {
  fr: 'fr-CD',
  sw: 'sw-CD',
  en: 'en-CD',
  ln: 'ln-CD',
}

export function AuditLogsPage() {
  const { locale, t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const canRead = hasSchoolPermission(school, 'audit.read')
  const [entityType, setEntityType] = useUrlFilter('entityType')
  const [action, setAction] = useUrlFilter('action')
  const [actorUserId, setActorUserId] = useUrlFilter('actorUserId')
  const [entityId, setEntityId] = useUrlFilter('entityId')
  const filters = compactFilters({
    entityType: useDeferredValue(entityType),
    action: useDeferredValue(action),
    actorUserId: useDeferredValue(actorUserId),
    entityId: useDeferredValue(entityId),
  })
  const query = useQuery({
    queryKey: auditLogKeys.list(schoolId, filters),
    queryFn: () => fetchAuditLogs(schoolId, filters),
    enabled: Boolean(school.schoolId && canRead),
  })
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)

  const clearFilters = () => {
    setEntityType('')
    setAction('')
    setActorUserId('')
    setEntityId('')
  }

  const logs = query.data ?? []
  const actorCount = new Set(logs.map(log => log.actorUserId).filter(Boolean)).size
  const changedFieldCount = logs.reduce((total, log) => total + countChangedFields(log), 0)

  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {t('audit.eyebrow')}
          </p>
          <h1 className="mt-1 text-xl font-semibold text-fg-title">{t('audit.title')}</h1>
          <p className="mt-1 max-w-2xl text-sm text-fg-muted">{t('audit.description')}</p>
        </div>
        <Button
          variant="outline"
          intent="gray"
          size="sm"
          className="gap-2"
          isDisabled={!school.schoolId || !canRead || query.isFetching}
          onPress={() => void query.refetch()}
        >
          <span
            aria-hidden="true"
            className={`iconify ph--arrows-clockwise ${query.isFetching ? 'animate-spin' : ''}`}
          />
          {t('audit.refresh')}
        </Button>
      </header>

      <div className="border-b border-border px-4 py-4 lg:px-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-fg-title">{t('audit.filters')}</h2>
          <Button variant="ghost" intent="gray" size="sm" onPress={clearFilters}>
            {t('audit.clear')}
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <FilterInput label={t('audit.entityType')} value={entityType} onChange={setEntityType} />
          <FilterInput label={t('audit.action')} value={action} onChange={setAction} />
          <FilterInput label={t('audit.actor')} value={actorUserId} onChange={setActorUserId} />
          <FilterInput label={t('audit.entityId')} value={entityId} onChange={setEntityId} />
        </div>
      </div>

      {!school.schoolId ? (
        <Message icon="ph--buildings" value={t('audit.noSchool')} />
      ) : !canRead ? (
        <Message icon="ph--lock-key" value={t('audit.forbidden')} />
      ) : query.isPending ? (
        <Message icon="ph--spinner-gap animate-spin" value={t('audit.loading')} />
      ) : query.error ? (
        <Message
          icon="ph--warning-circle"
          value={t('audit.error')}
          action={
            <Button variant="outline" intent="gray" size="sm" onPress={() => void query.refetch()}>
              {t('audit.refresh')}
            </Button>
          }
        />
      ) : (
        <div className="space-y-4 p-4 lg:p-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard icon="ph--list-checks" label={t('audit.total')} value={logs.length} />
            <MetricCard icon="ph--users" label={t('audit.actors')} value={actorCount} />
            <MetricCard icon="ph--git-diff" label={t('audit.changes')} value={changedFieldCount} />
            <MetricCard
              icon="ph--clock-counter-clockwise"
              label={t('audit.latest')}
              value={logs[0] ? formatAuditDate(logs[0].createdAt, locale) : '—'}
              compact
            />
          </div>
          <p className="text-xs text-fg-muted">{t('audit.resultsLimit')}</p>
          {!logs.length ? (
            <Message icon="ph--magnifying-glass" value={t('audit.empty')} compact />
          ) : (
            <AuditTable logs={logs} locale={locale} onSelect={setSelectedLog} />
          )}
        </div>
      )}

      <AuditDetails log={selectedLog} onClose={() => setSelectedLog(null)} />
    </section>
  )
}

function compactFilters(filters: Record<keyof AuditLogFilters, string>): AuditLogFilters {
  return Object.fromEntries(
    Object.entries(filters)
      .map(([key, value]) => [key, value.trim()])
      .filter(([, value]) => value),
  ) as AuditLogFilters
}

function FilterInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="grid gap-1.5 text-xs font-medium text-fg-muted">
      {label}
      <Input value={value} onChange={event => onChange(event.currentTarget.value)} />
    </label>
  )
}

function MetricCard({
  icon,
  label,
  value,
  compact = false,
}: {
  icon: string
  label: string
  value: number | string
  compact?: boolean
}) {
  return (
    <Card shadow={false} className="flex items-center gap-3 p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-ui bg-primary/10 text-primary">
        <span aria-hidden="true" className={`iconify ${icon} text-lg`} />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-fg-muted">{label}</p>
        <p className={`${compact ? 'truncate text-sm' : 'text-xl'} font-semibold text-fg-title`}>
          {value}
        </p>
      </div>
    </Card>
  )
}

function AuditTable({
  logs,
  locale,
  onSelect,
}: {
  logs: AuditLog[]
  locale: Locale
  onSelect: (log: AuditLog) => void
}) {
  const { t } = useI18n()
  return (
    <Card size="none" shadow={false} className="overflow-hidden">
      <Table aria-label={t('audit.title')} hoverable>
        <TableColumns>
          <TableColumn id="date" isRowHeader>
            {t('audit.date')}
          </TableColumn>
          <TableColumn id="action">{t('audit.action')}</TableColumn>
          <TableColumn id="target">{t('audit.target')}</TableColumn>
          <TableColumn id="actor">{t('audit.actor')}</TableColumn>
          <TableColumn id="details">{t('audit.details')}</TableColumn>
        </TableColumns>
        <TableRows items={logs}>
          {log => (
            <TableRow id={log.id}>
              <TableCell>
                <time dateTime={log.createdAt} className="whitespace-nowrap text-xs text-fg-muted">
                  {formatAuditDate(log.createdAt, locale)}
                </time>
              </TableCell>
              <TableCell>
                <StatusBadge tone={actionTone(log.action)} dot>
                  {log.action}
                </StatusBadge>
              </TableCell>
              <TableCell>
                <p className="font-medium text-fg-title">{log.entityType}</p>
                <p className="max-w-48 truncate font-mono text-xs text-fg-muted">
                  {log.entityId ?? '—'}
                </p>
              </TableCell>
              <TableCell>
                <span className="font-mono text-xs text-fg-muted">
                  {log.actorUserId ? compactId(log.actorUserId) : t('audit.system')}
                </span>
              </TableCell>
              <TableCell>
                <Button variant="ghost" intent="gray" size="sm" onPress={() => onSelect(log)}>
                  {t('audit.view')}
                </Button>
              </TableCell>
            </TableRow>
          )}
        </TableRows>
      </Table>
    </Card>
  )
}

function AuditDetails({ log, onClose }: { log: AuditLog | null; onClose: () => void }) {
  const { locale, t } = useI18n()
  return (
    <Modal isOpen={Boolean(log)} onOpenChange={open => !open && onClose()}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>{t('audit.details')}</ModalTitle>
        </ModalHeader>
        <ModalBody className="space-y-4">
          {log ? (
            <>
              <div className="grid gap-2 rounded-ui bg-surface-background p-3 text-sm sm:grid-cols-2">
                <Detail label={t('audit.date')} value={formatAuditDate(log.createdAt, locale)} />
                <Detail label={t('audit.action')} value={log.action} />
                <Detail label={t('audit.entityType')} value={log.entityType} />
                <Detail label={t('audit.entityId')} value={log.entityId ?? '—'} />
                <Detail label={t('audit.actor')} value={log.actorUserId ?? t('audit.system')} />
              </div>
              <Snapshot title={t('audit.before')} value={log.before} />
              <Snapshot title={t('audit.after')} value={log.after} />
            </>
          ) : null}
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" intent="gray" onPress={onClose}>
            {t('audit.close')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-fg-muted">{label}</p>
      <p className="truncate font-mono text-xs text-fg-title">{value}</p>
    </div>
  )
}

function Snapshot({ title, value }: { title: string; value: AuditLog['before'] }) {
  const { t } = useI18n()
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold text-fg-title">{title}</h3>
      <pre className="max-h-56 overflow-auto rounded-ui bg-fg-title p-3 text-xs whitespace-pre-wrap text-background">
        {value ? JSON.stringify(value, null, 2) : t('audit.noSnapshot')}
      </pre>
    </section>
  )
}

function Message({
  icon,
  value,
  action,
  compact = false,
}: {
  icon: string
  value: string
  action?: React.ReactNode
  compact?: boolean
}) {
  return (
    <div
      className={`flex ${compact ? 'min-h-48' : 'min-h-72'} flex-col items-center justify-center gap-3 px-4 text-center`}
    >
      <span aria-hidden="true" className={`iconify ${icon} text-2xl text-fg-muted`} />
      <p className="max-w-lg text-sm text-fg-muted">{value}</p>
      {action}
    </div>
  )
}

function actionTone(action: string): StatusBadgeTone {
  const normalized = action.toLowerCase()
  if (/(delete|destroy|void|revoke|reject)/.test(normalized)) return 'danger'
  if (/(create|store|invite|activate|complete|collect)/.test(normalized)) return 'success'
  if (/(update|change|assign|link)/.test(normalized)) return 'info'
  return 'neutral'
}

function compactId(value: string) {
  return value.length > 14 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value
}

function formatAuditDate(value: string, locale: Locale) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(localeTags[locale], {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}
