import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Card } from '@schoolar/ui/jk/card'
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
import { reportKeys } from '~/entities/report/query-keys'
import { useI18n } from '~/i18n'
import type { Locale } from '~/i18n/dictionaries'
import { fetchCollectionsSummary, fetchOverdueFees } from '~/shared/api/reporting'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'

const localeTags: Record<Locale, string> = {
  fr: 'fr-CD',
  sw: 'sw-CD',
  en: 'en-CD',
  ln: 'ln-CD',
}

export function OperationalDashboardPage() {
  const { locale, t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const canRead = hasSchoolPermission(school, 'reports.read')
  const collections = useQuery({
    queryKey: reportKeys.collections(schoolId),
    queryFn: () => fetchCollectionsSummary(schoolId),
    enabled: Boolean(school.schoolId && canRead),
  })
  const overdue = useQuery({
    queryKey: reportKeys.overdue(schoolId),
    queryFn: () => fetchOverdueFees(schoolId),
    enabled: Boolean(school.schoolId && canRead),
  })
  const rows = collections.data ?? []
  const overdueRows = overdue.data ?? []
  const allocations = rows.reduce((total, row) => total + row.allocationsCount, 0)
  const overdueStudents = new Set(overdueRows.map(row => row.studentId)).size

  const refresh = async () => {
    await Promise.all([collections.refetch(), overdue.refetch()])
  }

  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {t('dashboard.eyebrow')}
          </p>
          <h1 className="mt-1 text-xl font-semibold text-fg-title">{t('dashboard.title')}</h1>
          <p className="mt-1 max-w-2xl text-sm text-fg-muted">{t('dashboard.description')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/$school/paiement/new"
            params={{ school: school.schoolSlug }}
            className="inline-flex h-8 items-center gap-2 rounded-ui bg-primary px-3 text-xs font-semibold text-white"
          >
            <span aria-hidden="true" className="iconify ph--receipt" />
            {t('dashboard.newPayment')}
          </Link>
          <Button
            variant="outline"
            intent="gray"
            size="sm"
            className="gap-2"
            isDisabled={
              !school.schoolId || !canRead || collections.isFetching || overdue.isFetching
            }
            onPress={() => void refresh()}
          >
            <span aria-hidden="true" className="iconify ph--arrows-clockwise" />
            {t('dashboard.refresh')}
          </Button>
        </div>
      </header>

      {!school.schoolId ? (
        <Message icon="ph--buildings" value={t('dashboard.noSchool')} />
      ) : !canRead ? (
        <Message icon="ph--lock-key" value={t('dashboard.forbidden')} />
      ) : collections.isPending || overdue.isPending ? (
        <Message icon="ph--spinner-gap animate-spin" value={t('dashboard.loading')} />
      ) : collections.error || overdue.error ? (
        <Message
          icon="ph--warning-circle"
          value={t('dashboard.error')}
          action={
            <Button variant="outline" intent="gray" size="sm" onPress={() => void refresh()}>
              {t('dashboard.refresh')}
            </Button>
          }
        />
      ) : (
        <div className="mx-auto w-full max-w-[1600px] space-y-5 p-4 lg:p-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric
              icon="ph--tag"
              label={t('dashboard.feeTypes')}
              value={rows.length}
              tone="primary"
            />
            <Metric
              icon="ph--check-circle"
              label={t('dashboard.allocations')}
              value={allocations}
              tone="success"
            />
            <Metric
              icon="ph--calendar-x"
              label={t('dashboard.overdueLines')}
              value={overdueRows.length}
              tone="warning"
            />
            <Metric
              icon="ph--student"
              label={t('dashboard.overdueStudents')}
              value={overdueStudents}
              tone="danger"
            />
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            <DashboardCard
              title={t('dashboard.collectionsTitle')}
              description={t('dashboard.collectionsDescription')}
              action={{ label: t('dashboard.viewReports'), to: '/reports' }}
            >
              {!rows.length ? (
                <Message icon="ph--receipt" value={t('dashboard.emptyCollections')} compact />
              ) : (
                <Table aria-label={t('dashboard.collectionsTitle')} hoverable>
                  <TableColumns>
                    <TableColumn id="fee" isRowHeader>
                      {t('dashboard.fee')}
                    </TableColumn>
                    <TableColumn id="currency">{t('reports.currency')}</TableColumn>
                    <TableColumn id="amount">{t('dashboard.amount')}</TableColumn>
                  </TableColumns>
                  <TableRows items={rows.slice(0, 6)}>
                    {row => (
                      <TableRow id={`${row.feeTypeId}-${row.currency}`}>
                        <TableCell className="font-medium text-fg-title">
                          {row.feeTypeName}
                        </TableCell>
                        <TableCell>
                          <StatusBadge tone="info">{row.currency}</StatusBadge>
                        </TableCell>
                        <TableCell>
                          {formatMinorAmount(row.collectedMinor, row.currency, localeTags[locale])}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableRows>
                </Table>
              )}
            </DashboardCard>
            <DashboardCard
              title={t('dashboard.overdueTitle')}
              description={t('dashboard.overdueDescription')}
              action={{ label: t('dashboard.viewOverdue'), to: '/reports/overdue' }}
            >
              {!overdueRows.length ? (
                <Message icon="ph--check-circle" value={t('dashboard.emptyOverdue')} compact />
              ) : (
                <Table aria-label={t('dashboard.overdueTitle')} hoverable>
                  <TableColumns>
                    <TableColumn id="student" isRowHeader>
                      {t('dashboard.student')}
                    </TableColumn>
                    <TableColumn id="date">{t('dashboard.dueDate')}</TableColumn>
                    <TableColumn id="amount">{t('dashboard.amount')}</TableColumn>
                  </TableColumns>
                  <TableRows items={overdueRows.slice(0, 6)}>
                    {row => (
                      <TableRow id={`${row.studentId}-${row.scheduleEntryId}`}>
                        <TableCell>
                          <p className="font-medium text-fg-title">{row.studentFullName}</p>
                          <p className="text-xs text-fg-muted">{row.studentMatricule}</p>
                        </TableCell>
                        <TableCell>{formatDate(row.dueDate, locale)}</TableCell>
                        <TableCell>
                          {formatMinorAmount(row.remainingMinor, row.currency, localeTags[locale])}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableRows>
                </Table>
              )}
            </DashboardCard>
          </div>
        </div>
      )}
    </section>
  )
}

const toneClasses = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-destructive/10 text-destructive',
}

function Metric({
  icon,
  label,
  value,
  tone,
}: {
  icon: string
  label: string
  value: number
  tone: keyof typeof toneClasses
}) {
  return (
    <Card shadow={false} className="flex items-center gap-3 p-4">
      <span className={`flex size-10 items-center justify-center rounded-ui ${toneClasses[tone]}`}>
        <span aria-hidden="true" className={`iconify ${icon} text-lg`} />
      </span>
      <div>
        <p className="text-xs text-fg-muted">{label}</p>
        <p className="text-xl font-semibold text-fg-title">{value}</p>
      </div>
    </Card>
  )
}

function DashboardCard({
  title,
  description,
  action,
  children,
}: {
  title: string
  description: string
  action: { label: string; to: string }
  children: React.ReactNode
}) {
  return (
    <Card size="none" shadow={false} className="overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-border p-4">
        <div>
          <h2 className="text-sm font-semibold text-fg-title">{title}</h2>
          <p className="mt-1 text-xs text-fg-muted">{description}</p>
        </div>
        <Link
          to={action.to as never}
          className="shrink-0 text-xs font-semibold text-primary hover:underline"
        >
          {action.label}
        </Link>
      </div>
      {children}
    </Card>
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
