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
import { cashSessionKeys } from '~/entities/cash-session/query-keys'
import { formatMinorAmount } from '~/entities/fee/mappers'
import { paymentKeys } from '~/entities/payment/query-keys'
import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import { useI18n } from '~/i18n'
import { fetchCashSessions, fetchPayments } from '~/shared/api/finance'
import { fetchFinancialAccounts } from '~/shared/api/settings'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { FinancePageShell, QueryMessage } from './ui'

export type CashbookView = 'movements' | 'accounts' | 'reconciliation'

export function CashbookPage({ initialView = 'movements' }: { initialView?: CashbookView }) {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const sessions = useQuery({
    queryKey: cashSessionKeys.list(schoolId),
    queryFn: () => fetchCashSessions(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const payments = useQuery({
    queryKey: paymentKeys.list(schoolId, {}),
    queryFn: () => fetchPayments(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const accounts = useQuery({
    queryKey: schoolSettingsKeys.accounts(schoolId),
    queryFn: () => fetchFinancialAccounts(schoolId),
    enabled: Boolean(school.schoolId && initialView === 'accounts'),
  })
  return (
    <FinancePageShell
      title={t('cash.title')}
      description={t('cash.description')}
      action={
        <div className="flex gap-2">
          <Button variant="outline" intent="gray">
            <Link to="/$school/cashbook/sessions" params={{ school: school.schoolSlug }}>
              {t('cash.sessions')}
            </Link>
          </Button>
          {hasSchoolPermission(school, 'cash.open') ? (
            <Button variant="solid" intent="primary">
              <Link to="/$school/cashbook/sessions/new" params={{ school: school.schoolSlug }}>
                {t('cash.open')}
              </Link>
            </Button>
          ) : null}
        </div>
      }
    >
      {initialView === 'accounts' ? (
        <AccountsView query={accounts} />
      ) : initialView === 'reconciliation' ? (
        <ReconciliationView
          sessions={sessions.data ?? []}
          pending={sessions.isPending}
          error={Boolean(sessions.error)}
        />
      ) : (
        <MovementsView
          payments={payments.data ?? []}
          pending={payments.isPending}
          error={Boolean(payments.error)}
        />
      )}
    </FinancePageShell>
  )
}

function MovementsView({
  payments,
  pending,
  error,
}: {
  payments: Awaited<ReturnType<typeof fetchPayments>>
  pending: boolean
  error: boolean
}) {
  const { t } = useI18n()
  if (pending) return <QueryMessage kind="loading" />
  if (error) return <QueryMessage kind="error" />
  if (!payments.length) return <QueryMessage kind="empty" />
  return (
    <Table aria-label={t('cash.title')}>
      <TableColumns>
        <TableColumn id="receipt" isRowHeader>
          {t('payments.receipt')}
        </TableColumn>
        <TableColumn id="date">{t('finance.date')}</TableColumn>
        <TableColumn id="amount">{t('finance.amount')}</TableColumn>
        <TableColumn id="status">{t('finance.status')}</TableColumn>
      </TableColumns>
      <TableRows items={payments}>
        {payment => (
          <TableRow id={payment.id}>
            <TableCell>{payment.receiptNumber}</TableCell>
            <TableCell>{new Date(payment.createdAt).toLocaleString()}</TableCell>
            <TableCell>
              {formatMinorAmount(payment.totalTenderedMinor, payment.tenders[0]?.currency ?? 'USD')}
            </TableCell>
            <TableCell>
              <StatusBadge tone={payment.status === 'completed' ? 'success' : 'danger'}>
                {payment.status}
              </StatusBadge>
            </TableCell>
          </TableRow>
        )}
      </TableRows>
    </Table>
  )
}

function AccountsView({
  query,
}: {
  query: ReturnType<typeof useQuery<Awaited<ReturnType<typeof fetchFinancialAccounts>>>>
}) {
  const { t } = useI18n()
  if (query.isPending) return <QueryMessage kind="loading" />
  if (query.error) return <QueryMessage kind="error" />
  if (!query.data?.length) return <QueryMessage kind="empty" />
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {query.data.map(account => (
        <Card key={account.id} className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-semibold text-fg-title">{account.name}</h2>
              <p className="text-sm text-fg-muted">
                {account.kind} · {account.currency}
              </p>
            </div>
            <StatusBadge tone={account.enabled ? 'success' : 'info'}>
              {account.enabled ? 'Actif' : 'Inactif'}
            </StatusBadge>
          </div>
          <p className="mt-5 text-xs text-fg-muted">{t('cash.description')}</p>
        </Card>
      ))}
    </div>
  )
}

function ReconciliationView({
  sessions,
  pending,
  error,
}: {
  sessions: Awaited<ReturnType<typeof fetchCashSessions>>
  pending: boolean
  error: boolean
}) {
  if (pending) return <QueryMessage kind="loading" />
  if (error) return <QueryMessage kind="error" />
  const closed = sessions.filter(session => session.status === 'closed')
  if (!closed.length) return <QueryMessage kind="empty" />
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {closed.map(session => (
        <Card key={session.id} className="p-5">
          <div className="flex justify-between">
            <span className="font-medium text-fg-title">{session.id.slice(0, 8)}</span>
            <StatusBadge tone="success">closed</StatusBadge>
          </div>
          <div className="mt-4 space-y-2">
            {session.funds.map(fund => (
              <div key={fund.currency} className="flex justify-between text-sm">
                <span>{fund.currency}</span>
                <span className={fund.varianceMinor ? 'text-danger' : 'text-success'}>
                  {formatMinorAmount(fund.varianceMinor ?? 0, fund.currency)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  )
}
