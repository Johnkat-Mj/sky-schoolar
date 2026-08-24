import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@schoolar/ui/jk/button'
import { Card } from '@schoolar/ui/jk/card'
import { Input } from '@schoolar/ui/jk/input'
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
import { feeKeys } from '~/entities/fee/query-keys'
import { formatMinorAmount } from '~/entities/fee/mappers'
import { sessionKeys } from '~/entities/session/query-keys'
import { studentKeys } from '~/entities/student/query-keys'
import { useCollectPayment } from '~/features/finance/use-finance-mutations'
import { useI18n } from '~/i18n'
import { fetchCashSessions, fetchStudentLedger } from '~/shared/api/finance'
import { fetchSessionContext } from '~/shared/api/session'
import { fetchStudents } from '~/shared/api/student-lifecycle'
import { useActiveSchool } from '~/shared/config/active-school'
import { FinancePageShell, FormField, QueryMessage } from './ui'
import { ReceiptModal } from './payments-page'

export function NewPaymentPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const context = useQuery({
    queryKey: sessionKeys.context(school.schoolId),
    queryFn: () => fetchSessionContext(school.schoolId),
    enabled: Boolean(school.schoolId),
  })
  const students = useQuery({
    queryKey: studentKeys.list(schoolId, { page: 1, perPage: 100 }),
    queryFn: () => fetchStudents(schoolId, { page: '1', perPage: '100', status: 'active' }),
    enabled: Boolean(school.schoolId),
  })
  const sessions = useQuery({
    queryKey: cashSessionKeys.list(schoolId),
    queryFn: () => fetchCashSessions(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const [studentId, setStudentId] = useState('')
  const ledger = useQuery({
    queryKey: feeKeys.ledger(schoolId, studentId),
    queryFn: () => fetchStudentLedger(schoolId, studentId),
    enabled: Boolean(school.schoolId && studentId),
  })
  const [allocations, setAllocations] = useState<Record<string, string>>({})
  const [tender, setTender] = useState('')
  const [receiptId, setReceiptId] = useState<string | null>(null)
  const mutation = useCollectPayment(schoolId)
  const activeSession = sessions.data?.find(
    item => item.status === 'open' && item.cashierUserId === context.data?.user.id,
  )
  const baseCurrency = context.data?.school?.baseCurrency ?? 'USD'
  const selectedAllocations = (ledger.data ?? []).flatMap(line => {
    const amountMinor = Math.round(Number(allocations[line.scheduleEntryId] ?? 0) * 100)
    return amountMinor > 0 ? [{ feeScheduleEntryId: line.scheduleEntryId, amountMinor }] : []
  })
  const submit = () => {
    if (!activeSession) return
    mutation.mutate(
      {
        sessionId: activeSession.id,
        body: {
          studentId,
          idempotencyKey: crypto.randomUUID(),
          tenders: [
            { currency: baseCurrency, receivedAmountMinor: Math.round(Number(tender) * 100) },
          ],
          allocations: selectedAllocations,
        },
      },
      { onSuccess: payment => setReceiptId(payment.id) },
    )
  }
  return (
    <FinancePageShell
      title={t('payments.new')}
      description={t('payments.description')}
      action={
        <Button
          variant="outline"
          intent="gray"
          onPress={() =>
            void navigate({ to: '/$school/paiement', params: { school: school.schoolSlug } })
          }
        >
          {t('finance.cancel')}
        </Button>
      }
    >
      {!activeSession && !sessions.isPending ? (
        <Card className="mb-4 border-warning p-4 text-sm text-warning">
          {t('payments.noSession')}
        </Card>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="p-4">
          <FormField label={t('payments.selectStudent')}>
            <Select
              selectedKey={studentId || null}
              onSelectionChange={key => {
                setStudentId(String(key))
                setAllocations({})
              }}
            >
              <SelectTrigger />
              <SelectContent>
                {(students.data?.data ?? []).map(student => (
                  <SelectItem key={student.id} id={student.id}>
                    {student.firstName} {student.lastName} · {student.matricule}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <h2 className="mb-3 mt-6 font-semibold text-fg-title">{t('payments.ledger')}</h2>
          {!studentId ? (
            <QueryMessage kind="empty" />
          ) : ledger.isPending ? (
            <QueryMessage kind="loading" />
          ) : ledger.error ? (
            <QueryMessage kind="error" />
          ) : ledger.data?.length ? (
            <Table aria-label={t('payments.ledger')}>
              <TableColumns>
                <TableColumn id="fee" isRowHeader>
                  {t('overdue.fee')}
                </TableColumn>
                <TableColumn id="remaining">{t('finance.amount')}</TableColumn>
                <TableColumn id="status">{t('finance.status')}</TableColumn>
                <TableColumn id="allocation">Affectation</TableColumn>
              </TableColumns>
              <TableRows items={ledger.data}>
                {line => (
                  <TableRow id={line.scheduleEntryId}>
                    <TableCell>
                      <div className="font-medium">{line.feeTypeName}</div>
                      <div className="text-xs text-fg-muted">{line.label}</div>
                    </TableCell>
                    <TableCell>{formatMinorAmount(line.remainingMinor, line.currency)}</TableCell>
                    <TableCell>
                      <StatusBadge
                        tone={
                          line.status === 'paid' || line.status === 'waived'
                            ? 'success'
                            : line.status === 'due'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {line.status}
                      </StatusBadge>
                    </TableCell>
                    <TableCell>
                      <Input
                        aria-label={`Allocation ${line.feeTypeName}`}
                        type="number"
                        min="0"
                        max={line.remainingMinor / 100}
                        disabled={line.remainingMinor === 0}
                        value={allocations[line.scheduleEntryId] ?? ''}
                        onChange={e =>
                          setAllocations({
                            ...allocations,
                            [line.scheduleEntryId]: e.currentTarget.value,
                          })
                        }
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableRows>
            </Table>
          ) : (
            <QueryMessage kind="empty" />
          )}
        </Card>
        <Card className="h-fit space-y-4 p-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-fg-muted">
              {t('payments.selectSession')}
            </p>
            <p className="mt-1 font-medium text-fg-title">{activeSession?.id ?? '—'}</p>
          </div>
          <FormField label={`${t('payments.tender')} (${baseCurrency})`}>
            <Input
              type="number"
              min="0"
              value={tender}
              onChange={e => setTender(e.currentTarget.value)}
            />
          </FormField>
          {mutation.error ? <p className="text-sm text-danger">{mutation.error.message}</p> : null}
          <Button
            className="w-full"
            variant="solid"
            intent="primary"
            isDisabled={
              !activeSession ||
              !studentId ||
              !Number(tender) ||
              !selectedAllocations.length ||
              mutation.isPending
            }
            onPress={submit}
          >
            {t('payments.collect')}
          </Button>
        </Card>
      </div>
      {receiptId ? (
        <ReceiptModal
          schoolId={schoolId}
          paymentId={receiptId}
          close={() => {
            setReceiptId(null)
            void navigate({ to: '/$school/paiement', params: { school: school.schoolSlug } })
          }}
        />
      ) : null}
    </FinancePageShell>
  )
}
