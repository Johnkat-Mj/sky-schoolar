import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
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
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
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
import type { CashSession } from '~/entities/cash-session/types'
import { formatMinorAmount } from '~/entities/fee/mappers'
import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import { sessionKeys } from '~/entities/session/query-keys'
import { useCashSessionMutation } from '~/features/finance/use-finance-mutations'
import { useI18n } from '~/i18n'
import { fetchCashSessions } from '~/shared/api/finance'
import { fetchSessionContext } from '~/shared/api/session'
import { fetchFinancialAccounts } from '~/shared/api/settings'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { FinancePageShell, FormField, QueryMessage } from './ui'

export function CashSessionsPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const query = useQuery({
    queryKey: cashSessionKeys.list(schoolId),
    queryFn: () => fetchCashSessions(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const mutation = useCashSessionMutation(schoolId)
  return (
    <FinancePageShell
      title={t('cash.sessions')}
      description={t('cash.description')}
      action={
        hasSchoolPermission(school, 'cash.open') ? (
          <Button variant="solid" intent="primary">
            <Link to="/$school/cashbook/sessions/new" params={{ school: school.schoolSlug }}>
              {t('cash.open')}
            </Link>
          </Button>
        ) : undefined
      }
    >
      {query.isPending ? (
        <QueryMessage kind="loading" />
      ) : query.error ? (
        <QueryMessage kind="error" />
      ) : query.data.length ? (
        <Table aria-label={t('cash.sessions')}>
          <TableColumns>
            <TableColumn id="session" isRowHeader>
              Session
            </TableColumn>
            <TableColumn id="created">{t('finance.date')}</TableColumn>
            <TableColumn id="funds">{t('cash.openingFund')}</TableColumn>
            <TableColumn id="status">{t('finance.status')}</TableColumn>
            <TableColumn id="actions">{t('finance.actions')}</TableColumn>
          </TableColumns>
          <TableRows items={query.data}>
            {session => (
              <TableRow id={session.id}>
                <TableCell>
                  <Link
                    className="font-medium text-primary"
                    to="/$school/cashbook/sessions/$id"
                    params={{ school: school.schoolSlug, id: session.id }}
                  >
                    {session.id.slice(0, 8)}
                  </Link>
                </TableCell>
                <TableCell>{new Date(session.createdAt).toLocaleString()}</TableCell>
                <TableCell>
                  {session.funds
                    .map(fund => formatMinorAmount(fund.expectedAmountMinor, fund.currency))
                    .join(' · ')}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    tone={
                      session.status === 'open'
                        ? 'success'
                        : session.status === 'closed'
                          ? 'info'
                          : 'warning'
                    }
                  >
                    {session.status}
                  </StatusBadge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {session.status === 'pending_confirmation' &&
                    hasSchoolPermission(school, 'cash.open') ? (
                      <Button
                        size="sm"
                        variant="outline"
                        intent="gray"
                        isDisabled={mutation.isPending}
                        onPress={() =>
                          mutation.mutate({ action: 'confirm', sessionId: session.id })
                        }
                      >
                        {t('cash.confirm')}
                      </Button>
                    ) : null}
                    {session.status === 'open' && hasSchoolPermission(school, 'cash.close') ? (
                      <CloseSessionModal session={session} schoolId={schoolId} />
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableRows>
        </Table>
      ) : (
        <QueryMessage kind="empty" />
      )}
    </FinancePageShell>
  )
}

export function CashSessionDetailPage({ sessionId }: { sessionId: string }) {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const query = useQuery({
    queryKey: cashSessionKeys.detail(schoolId, sessionId),
    queryFn: async () =>
      (await fetchCashSessions(schoolId)).find(item => item.id === sessionId) ?? null,
    enabled: Boolean(school.schoolId),
  })
  const session = query.data
  return (
    <FinancePageShell
      title={`${t('cash.sessions')} · ${sessionId.slice(0, 8)}`}
      description={t('cash.description')}
      action={
        <Button variant="outline" intent="gray">
          <Link to="/$school/cashbook/sessions" params={{ school: school.schoolSlug }}>
            {t('finance.close')}
          </Link>
        </Button>
      }
    >
      {query.isPending ? (
        <QueryMessage kind="loading" />
      ) : query.error ? (
        <QueryMessage kind="error" />
      ) : !session ? (
        <QueryMessage kind="empty" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <h2 className="font-semibold text-fg-title">{t('finance.status')}</h2>
            <StatusBadge className="mt-3" tone={session.status === 'open' ? 'success' : 'info'}>
              {session.status}
            </StatusBadge>
            <p className="mt-4 text-sm text-fg-muted">{session.note ?? '—'}</p>
          </Card>
          <Card className="p-5">
            <h2 className="font-semibold text-fg-title">{t('cash.reconciliation')}</h2>
            <div className="mt-3 space-y-2">
              {session.funds.map(fund => (
                <div key={fund.currency} className="flex justify-between text-sm">
                  <span>{fund.currency}</span>
                  <span>
                    {formatMinorAmount(
                      fund.physicalAmountMinor ?? fund.expectedAmountMinor,
                      fund.currency,
                    )}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </FinancePageShell>
  )
}

export function NewCashSessionPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const context = useQuery({
    queryKey: sessionKeys.context(school.schoolId),
    queryFn: () => fetchSessionContext(school.schoolId),
    enabled: Boolean(school.schoolId),
  })
  const accounts = useQuery({
    queryKey: schoolSettingsKeys.accounts(schoolId),
    queryFn: () => fetchFinancialAccounts(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const mutation = useCashSessionMutation(schoolId)
  const [accountId, setAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const account = accounts.data?.find(item => item.id === accountId)
  const submit = () => {
    if (!context.data?.user.id || !account) return
    mutation.mutate(
      {
        action: 'open',
        body: {
          financialAccountId: account.id,
          cashierUserId: context.data.user.id,
          note: note || null,
          openingFunds: [
            { currency: account.currency, expectedAmountMinor: Math.round(Number(amount) * 100) },
          ],
        },
      },
      {
        onSuccess: () =>
          void navigate({
            to: '/$school/cashbook/sessions',
            params: { school: school.schoolSlug },
          }),
      },
    )
  }
  return (
    <FinancePageShell title={t('cash.open')} description={t('cash.description')}>
      <Card className="mx-auto max-w-xl space-y-4 p-5">
        <FormField label={t('cash.accounts')}>
          <Select
            selectedKey={accountId || null}
            onSelectionChange={key => setAccountId(String(key))}
          >
            <SelectTrigger />
            <SelectContent>
              {(accounts.data ?? [])
                .filter(item => item.enabled)
                .map(item => (
                  <SelectItem key={item.id} id={item.id}>
                    {item.name} · {item.currency}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label={t('cash.openingFund')}>
          <Input
            type="number"
            min="0"
            value={amount}
            onChange={e => setAmount(e.currentTarget.value)}
          />
        </FormField>
        <FormField label={t('cash.note')}>
          <Input value={note} onChange={e => setNote(e.currentTarget.value)} />
        </FormField>
        {mutation.error ? <p className="text-sm text-danger">{mutation.error.message}</p> : null}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            intent="gray"
            onPress={() =>
              void navigate({
                to: '/$school/cashbook/sessions',
                params: { school: school.schoolSlug },
              })
            }
          >
            {t('finance.cancel')}
          </Button>
          <Button
            variant="solid"
            intent="primary"
            isDisabled={!account || !context.data?.user.id || mutation.isPending}
            onPress={submit}
          >
            {t('cash.open')}
          </Button>
        </div>
      </Card>
    </FinancePageShell>
  )
}

function CloseSessionModal({ session, schoolId }: { session: CashSession; schoolId: string }) {
  const { t } = useI18n()
  const mutation = useCashSessionMutation(schoolId)
  const [open, setOpen] = useState(false)
  const [counts, setCounts] = useState<Record<string, string>>({})
  return (
    <Modal isOpen={open} onOpenChange={setOpen}>
      <Button size="sm" variant="soft" intent="destructive" onPress={() => setOpen(true)}>
        {t('cash.closeSession')}
      </Button>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>{t('cash.closeSession')}</ModalTitle>
        </ModalHeader>
        <ModalBody className="space-y-3">
          {session.funds.map(fund => (
            <FormField key={fund.currency} label={`${t('cash.physicalFund')} · ${fund.currency}`}>
              <Input
                type="number"
                min="0"
                value={counts[fund.currency] ?? ''}
                onChange={e => setCounts({ ...counts, [fund.currency]: e.currentTarget.value })}
              />
            </FormField>
          ))}
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" intent="gray" onPress={() => setOpen(false)}>
            {t('finance.cancel')}
          </Button>
          <Button
            variant="solid"
            intent="destructive"
            isDisabled={
              mutation.isPending || session.funds.some(fund => counts[fund.currency] === undefined)
            }
            onPress={() =>
              mutation.mutate(
                {
                  action: 'close',
                  sessionId: session.id,
                  body: {
                    closingCounts: session.funds.map(fund => ({
                      currency: fund.currency,
                      physicalAmountMinor: Math.round(Number(counts[fund.currency]) * 100),
                    })),
                  },
                },
                { onSuccess: () => setOpen(false) },
              )
            }
          >
            {t('cash.closeSession')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
