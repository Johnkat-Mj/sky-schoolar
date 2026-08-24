import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Card } from '@schoolar/ui/jk/card'
import { Input } from '@schoolar/ui/jk/input'
import {
  Table,
  TableCell,
  TableColumn,
  TableColumns,
  TableRow,
  TableRows,
} from '@schoolar/ui/jk/table'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { formatMinorAmount } from '~/entities/fee/mappers'
import type { OverdueLine } from '~/entities/fee/types'
import { reportKeys } from '~/entities/report/query-keys'
import type { CollectionSummaryLine, ReportDateRange } from '~/entities/report/types'
import { useI18n } from '~/i18n'
import type { Locale } from '~/i18n/dictionaries'
import { fetchCollectionsSummary, fetchOverdueFees } from '~/shared/api/reporting'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { useUrlFilter } from '~/shared/lib/use-url-filter'

type ReportView = 'overview' | 'collections' | 'overdue'

const localeTags: Record<Locale, string> = {
  fr: 'fr-CD',
  sw: 'sw-CD',
  en: 'en-CD',
  ln: 'ln-CD',
}

export function OperationalReportsPage({ view }: { view: ReportView }) {
  const { locale, t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const canRead = hasSchoolPermission(school, 'reports.read')
  const [since, setSince] = useUrlFilter('since')
  const [until, setUntil] = useUrlFilter('until')
  const range: ReportDateRange = {
    ...(since ? { since } : {}),
    ...(until ? { until } : {}),
  }
  const validRange = !since || !until || since <= until
  const collections = useQuery({
    queryKey: reportKeys.collections(schoolId, range),
    queryFn: () => fetchCollectionsSummary(schoolId, range),
    enabled: Boolean(school.schoolId && canRead && validRange && view !== 'overdue'),
  })
  const overdue = useQuery({
    queryKey: reportKeys.overdue(schoolId),
    queryFn: () => fetchOverdueFees(schoolId),
    enabled: Boolean(school.schoolId && canRead && view !== 'collections'),
  })
  const isPending =
    (view !== 'overdue' && collections.isPending) || (view !== 'collections' && overdue.isPending)
  const hasError =
    (view !== 'overdue' && collections.error) || (view !== 'collections' && overdue.error)

  const refresh = async () => {
    await Promise.all([
      ...(view !== 'overdue' ? [collections.refetch()] : []),
      ...(view !== 'collections' ? [overdue.refetch()] : []),
    ])
  }

  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {t('reports.eyebrow')}
          </p>
          <h1 className="mt-1 text-xl font-semibold text-fg-title">{t('reports.title')}</h1>
          <p className="mt-1 max-w-2xl text-sm text-fg-muted">{t('reports.description')}</p>
        </div>
        <Button
          variant="outline"
          intent="gray"
          size="sm"
          className="gap-2"
          isDisabled={!school.schoolId || !canRead || collections.isFetching || overdue.isFetching}
          onPress={() => void refresh()}
        >
          <span aria-hidden="true" className="iconify ph--arrows-clockwise" />
          {t('reports.refresh')}
        </Button>
      </header>

      <ReportNavigation active={view} />

      {view !== 'overdue' ? (
        <div className="flex flex-wrap items-end gap-3 border-b border-border px-4 py-3 lg:px-6">
          <DateFilter label={t('reports.since')} value={since} onChange={setSince} />
          <DateFilter label={t('reports.until')} value={until} onChange={setUntil} />
          <Button
            variant="ghost"
            intent="gray"
            size="sm"
            onPress={() => {
              setSince('')
              setUntil('')
            }}
          >
            {t('reports.clearDates')}
          </Button>
          {!validRange ? (
            <p role="alert" className="w-full text-xs text-destructive">
              {t('reports.invalidRange')}
            </p>
          ) : null}
        </div>
      ) : null}

      {!school.schoolId ? (
        <Message icon="ph--buildings" value={t('reports.noSchool')} />
      ) : !canRead ? (
        <Message icon="ph--lock-key" value={t('reports.forbidden')} />
      ) : !validRange ? null : isPending ? (
        <Message icon="ph--spinner-gap animate-spin" value={t('reports.loading')} />
      ) : hasError ? (
        <Message
          icon="ph--warning-circle"
          value={t('reports.error')}
          action={
            <Button variant="outline" intent="gray" size="sm" onPress={() => void refresh()}>
              {t('reports.refresh')}
            </Button>
          }
        />
      ) : (
        <div className="space-y-4 p-4 lg:p-6">
          {view === 'overview' ? (
            <Overview
              collections={collections.data ?? []}
              overdue={overdue.data ?? []}
              locale={locale}
            />
          ) : null}
          {view === 'collections' ? (
            <CollectionsReport rows={collections.data ?? []} locale={locale} />
          ) : null}
          {view === 'overdue' ? <OverdueReport rows={overdue.data ?? []} locale={locale} /> : null}
        </div>
      )}
    </section>
  )
}

function ReportNavigation({ active }: { active: ReportView }) {
  const { t } = useI18n()
  const tabs = [
    { id: 'overview', label: t('reports.overview'), to: '/reports', icon: 'ph--chart-pie-slice' },
    {
      id: 'collections',
      label: t('reports.collections'),
      to: '/reports/payments',
      icon: 'ph--receipt',
    },
    {
      id: 'overdue',
      label: t('reports.overdue'),
      to: '/reports/overdue',
      icon: 'ph--warning-circle',
    },
    { id: 'classes', label: t('reports.classes'), to: '/reports/classes', icon: 'ph--users-three' },
    {
      id: 'exports',
      label: t('reports.exports'),
      to: '/reports/exports',
      icon: 'ph--download-simple',
    },
  ]
  return (
    <nav
      aria-label={t('reports.title')}
      className="flex overflow-x-auto border-b border-border px-4 lg:px-6"
    >
      {tabs.map(tab => (
        <Link
          key={tab.id}
          to={tab.to as never}
          className={`flex h-11 min-w-max items-center gap-2 border-b-2 px-3 text-xs font-medium ${
            active === tab.id
              ? 'border-primary text-primary'
              : 'border-transparent text-fg-muted hover:text-fg-title'
          }`}
        >
          <span aria-hidden="true" className={`iconify ${tab.icon}`} />
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}

function Overview({
  collections,
  overdue,
  locale,
}: {
  collections: CollectionSummaryLine[]
  overdue: OverdueLine[]
  locale: Locale
}) {
  const { t } = useI18n()
  const allocations = collections.reduce((total, row) => total + row.allocationsCount, 0)
  const overdueStudents = new Set(overdue.map(row => row.studentId)).size
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon="ph--tag" label={t('reports.feeTypes')} value={collections.length} />
        <Metric icon="ph--check-circle" label={t('reports.allocations')} value={allocations} />
        <Metric icon="ph--calendar-x" label={t('reports.overdueLines')} value={overdue.length} />
        <Metric icon="ph--student" label={t('reports.overdueStudents')} value={overdueStudents} />
      </div>
      <MethodNotice />
      <div className="grid gap-4 xl:grid-cols-2">
        <ReportCard
          title={t('reports.collectionSummary')}
          description={t('reports.collectionDescription')}
        >
          <CollectionsReport rows={collections.slice(0, 6)} locale={locale} embedded />
        </ReportCard>
        <ReportCard
          title={t('reports.overdueSummary')}
          description={t('reports.overdueDescription')}
        >
          <OverdueReport rows={overdue.slice(0, 6)} locale={locale} embedded />
        </ReportCard>
      </div>
    </>
  )
}

function CollectionsReport({
  rows,
  locale,
  embedded = false,
}: {
  rows: CollectionSummaryLine[]
  locale: Locale
  embedded?: boolean
}) {
  const { t } = useI18n()
  if (!rows.length)
    return <Message icon="ph--receipt" value={t('reports.emptyCollections')} compact />
  const table = (
    <Table aria-label={t('reports.collectionSummary')} hoverable>
      <TableColumns>
        <TableColumn id="fee" isRowHeader>
          {t('reports.fee')}
        </TableColumn>
        <TableColumn id="currency">{t('reports.currency')}</TableColumn>
        <TableColumn id="allocations">{t('reports.allocations')}</TableColumn>
        <TableColumn id="amount">{t('reports.collected')}</TableColumn>
      </TableColumns>
      <TableRows items={rows}>
        {row => (
          <TableRow id={`${row.feeTypeId}-${row.currency}`}>
            <TableCell className="font-medium text-fg-title">{row.feeTypeName}</TableCell>
            <TableCell>
              <StatusBadge tone="info">{row.currency}</StatusBadge>
            </TableCell>
            <TableCell>{row.allocationsCount}</TableCell>
            <TableCell>
              {formatMinorAmount(row.collectedMinor, row.currency, localeTags[locale])}
            </TableCell>
          </TableRow>
        )}
      </TableRows>
    </Table>
  )
  return embedded ? (
    table
  ) : (
    <Card size="none" shadow={false} className="overflow-hidden">
      {table}
    </Card>
  )
}

function OverdueReport({
  rows,
  locale,
  embedded = false,
}: {
  rows: OverdueLine[]
  locale: Locale
  embedded?: boolean
}) {
  const { t } = useI18n()
  if (!rows.length)
    return <Message icon="ph--check-circle" value={t('reports.emptyOverdue')} compact />
  const table = (
    <Table aria-label={t('reports.overdueSummary')} hoverable>
      <TableColumns>
        <TableColumn id="student" isRowHeader>
          {t('reports.student')}
        </TableColumn>
        <TableColumn id="fee">{t('reports.fee')}</TableColumn>
        <TableColumn id="date">{t('reports.dueDate')}</TableColumn>
        <TableColumn id="amount">{t('reports.remaining')}</TableColumn>
        <TableColumn id="status">{t('finance.status')}</TableColumn>
      </TableColumns>
      <TableRows items={rows}>
        {row => (
          <TableRow id={`${row.studentId}-${row.scheduleEntryId}`}>
            <TableCell>
              <p className="font-medium text-fg-title">{row.studentFullName}</p>
              <p className="text-xs text-fg-muted">{row.studentMatricule}</p>
            </TableCell>
            <TableCell>
              {row.feeTypeName} · {row.label}
            </TableCell>
            <TableCell>{formatDate(row.dueDate, locale)}</TableCell>
            <TableCell>
              {formatMinorAmount(row.remainingMinor, row.currency, localeTags[locale])}
            </TableCell>
            <TableCell>
              <StatusBadge tone="danger">{t('reports.statusDue')}</StatusBadge>
            </TableCell>
          </TableRow>
        )}
      </TableRows>
    </Table>
  )
  return embedded ? (
    table
  ) : (
    <Card size="none" shadow={false} className="overflow-hidden">
      {table}
    </Card>
  )
}

function DateFilter({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="grid gap-1 text-xs font-medium text-fg-muted">
      {label}
      <Input type="date" value={value} onChange={event => onChange(event.currentTarget.value)} />
    </label>
  )
}

function Metric({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <Card shadow={false} className="flex items-center gap-3 p-4">
      <span className="flex size-10 items-center justify-center rounded-ui bg-primary/10 text-primary">
        <span aria-hidden="true" className={`iconify ${icon} text-lg`} />
      </span>
      <div>
        <p className="text-xs text-fg-muted">{label}</p>
        <p className="text-xl font-semibold text-fg-title">{value}</p>
      </div>
    </Card>
  )
}

function ReportCard({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <Card size="none" shadow={false} className="overflow-hidden">
      <div className="border-b border-border p-4">
        <h2 className="text-sm font-semibold text-fg-title">{title}</h2>
        <p className="mt-1 text-xs text-fg-muted">{description}</p>
      </div>
      {children}
    </Card>
  )
}

function MethodNotice() {
  const { t } = useI18n()
  return (
    <div className="flex gap-2 rounded-ui border border-info/20 bg-info/5 p-3 text-xs text-info">
      <span aria-hidden="true" className="iconify ph--info mt-0.5" />
      <p>{t('reports.serverMethod')}</p>
    </div>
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
      className={`flex ${compact ? 'min-h-44' : 'min-h-72'} flex-col items-center justify-center gap-3 p-4 text-center`}
    >
      <span aria-hidden="true" className={`iconify ${icon} text-2xl text-fg-muted`} />
      <p className="max-w-lg text-sm text-fg-muted">{value}</p>
      {action}
    </div>
  )
}

function formatDate(value: string, locale: Locale) {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(localeTags[locale], { dateStyle: 'medium' }).format(date)
}
