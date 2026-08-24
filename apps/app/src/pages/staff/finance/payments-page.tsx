import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@schoolar/ui/jk/button'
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
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'
import { formatMinorAmount } from '~/entities/fee/mappers'
import { paymentKeys } from '~/entities/payment/query-keys'
import type { Payment } from '~/entities/payment/types'
import { useVoidPayment } from '~/features/finance/use-finance-mutations'
import { useI18n } from '~/i18n'
import { fetchPayments, fetchReceipt } from '~/shared/api/finance'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { FinancePageShell, FormField, QueryMessage } from './ui'

export type PaymentView = 'all' | 'today' | 'partial' | 'cancelled' | 'unsynced'

export function PaymentsPage({ initialView = 'all' }: { initialView?: PaymentView }) {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const query = useQuery({
    queryKey: paymentKeys.list(schoolId, {}),
    queryFn: () => fetchPayments(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const rows = filterPayments(query.data ?? [], initialView)
  const canCollect = hasSchoolPermission(school, 'payments.collect')
  return (
    <FinancePageShell
      title={t('payments.title')}
      description={t('payments.description')}
      action={
        canCollect ? (
          <Button variant="solid" intent="primary">
            <Link to="/$school/paiement/new" params={{ school: school.schoolSlug }}>
              {t('payments.new')}
            </Link>
          </Button>
        ) : undefined
      }
    >
      {query.isPending ? (
        <QueryMessage kind="loading" />
      ) : query.error ? (
        <QueryMessage kind="error" />
      ) : rows.length ? (
        <PaymentsTable rows={rows} schoolId={schoolId} />
      ) : (
        <QueryMessage kind="empty" />
      )}
    </FinancePageShell>
  )
}

function filterPayments(rows: Payment[], view: PaymentView) {
  if (view === 'cancelled') return rows.filter(row => row.status === 'voided')
  if (view === 'today')
    return rows.filter(row => row.createdAt.slice(0, 10) === new Date().toISOString().slice(0, 10))
  if (view === 'partial' || view === 'unsynced') return []
  return rows
}

function PaymentsTable({ rows, schoolId }: { rows: Payment[]; schoolId: string }) {
  const { t } = useI18n()
  const school = useActiveSchool()
  const [receiptId, setReceiptId] = useState<string | null>(null)
  const [voiding, setVoiding] = useState<Payment | null>(null)
  return (
    <>
      <Table aria-label={t('payments.title')}>
        <TableColumns>
          <TableColumn id="receipt" isRowHeader>
            {t('payments.receipt')}
          </TableColumn>
          <TableColumn id="date">{t('finance.date')}</TableColumn>
          <TableColumn id="amount">{t('finance.amount')}</TableColumn>
          <TableColumn id="status">{t('finance.status')}</TableColumn>
          <TableColumn id="actions">{t('finance.actions')}</TableColumn>
        </TableColumns>
        <TableRows items={rows}>
          {payment => (
            <TableRow id={payment.id}>
              <TableCell className="font-medium text-fg-title">{payment.receiptNumber}</TableCell>
              <TableCell>{new Date(payment.createdAt).toLocaleString()}</TableCell>
              <TableCell>
                {formatMinorAmount(
                  payment.totalAllocatedMinor,
                  payment.tenders[0]?.currency ?? 'USD',
                )}
              </TableCell>
              <TableCell>
                <StatusBadge tone={payment.status === 'completed' ? 'success' : 'danger'}>
                  {payment.status}
                </StatusBadge>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    intent="gray"
                    onPress={() => setReceiptId(payment.id)}
                  >
                    {t('finance.view')}
                  </Button>
                  {payment.status === 'completed' &&
                  hasSchoolPermission(school, 'payments.void') ? (
                    <Button
                      size="sm"
                      variant="soft"
                      intent="destructive"
                      onPress={() => setVoiding(payment)}
                    >
                      {t('payments.void')}
                    </Button>
                  ) : null}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableRows>
      </Table>
      {receiptId ? (
        <ReceiptModal schoolId={schoolId} paymentId={receiptId} close={() => setReceiptId(null)} />
      ) : null}
      {voiding ? (
        <VoidModal schoolId={schoolId} payment={voiding} close={() => setVoiding(null)} />
      ) : null}
    </>
  )
}

export function ReceiptModal({
  schoolId,
  paymentId,
  close,
}: {
  schoolId: string
  paymentId: string
  close: () => void
}) {
  const { t } = useI18n()
  const query = useQuery({
    queryKey: paymentKeys.receipt(schoolId, paymentId),
    queryFn: () => fetchReceipt(schoolId, paymentId),
  })
  const receipt = query.data
  return (
    <Modal
      isOpen
      onOpenChange={open => {
        if (!open) close()
      }}
    >
      <ModalContent size="md">
        <ModalHeader>
          <ModalTitle>{t('receipt.title')}</ModalTitle>
        </ModalHeader>
        <ModalBody>
          {query.isPending ? (
            <QueryMessage kind="loading" />
          ) : query.error || !receipt ? (
            <QueryMessage kind="error" />
          ) : (
            <article className="space-y-5 rounded-lg border border-dashed border-border p-5">
              <div className="text-center">
                <p className="font-semibold text-fg-title">{receipt.school.name}</p>
                <p className="text-xs text-fg-muted">{receipt.presentation.header}</p>
                <p className="mt-3 text-lg font-semibold">{receipt.receiptNumber}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <span>{receipt.student.fullName}</span>
                <span className="text-right">{receipt.student.matricule}</span>
                <span>{t('receipt.issuedAt')}</span>
                <span className="text-right">{new Date(receipt.issuedAt).toLocaleString()}</span>
              </div>
              <div className="border-t border-border pt-3 text-sm">
                <ReceiptLine
                  label={t('receipt.tendered')}
                  value={formatMinorAmount(
                    receipt.totals.tenderedMinor,
                    receipt.school.baseCurrency,
                  )}
                />
                <ReceiptLine
                  label={t('receipt.allocated')}
                  value={formatMinorAmount(
                    receipt.totals.allocatedMinor,
                    receipt.school.baseCurrency,
                  )}
                />
                {receipt.presentation.showBalance ? (
                  <ReceiptLine
                    label={t('receipt.change')}
                    value={formatMinorAmount(
                      receipt.totals.changeMinor,
                      receipt.school.baseCurrency,
                    )}
                  />
                ) : null}
              </div>
              {receipt.presentation.footer ? (
                <p className="text-center text-xs text-fg-muted">{receipt.presentation.footer}</p>
              ) : null}
            </article>
          )}
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" intent="gray" onPress={close}>
            {t('finance.close')}
          </Button>
          <Button variant="solid" intent="primary" onPress={() => window.print()}>
            Imprimer
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

function ReceiptLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-1">
      <span className="text-fg-muted">{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function VoidModal({
  schoolId,
  payment,
  close,
}: {
  schoolId: string
  payment: Payment
  close: () => void
}) {
  const { t } = useI18n()
  const mutation = useVoidPayment(schoolId)
  const [reason, setReason] = useState('')
  return (
    <Modal
      isOpen
      onOpenChange={open => {
        if (!open) close()
      }}
    >
      <ModalContent>
        <ModalHeader>
          <ModalTitle>{t('payments.void')}</ModalTitle>
        </ModalHeader>
        <ModalBody>
          <FormField label={t('payments.voidReason')}>
            <Input value={reason} onChange={e => setReason(e.currentTarget.value)} />
          </FormField>
          {mutation.error ? (
            <p className="mt-3 text-sm text-danger">{mutation.error.message}</p>
          ) : null}
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" intent="gray" onPress={close}>
            {t('finance.cancel')}
          </Button>
          <Button
            variant="solid"
            intent="destructive"
            isDisabled={reason.trim().length < 2 || mutation.isPending}
            onPress={() => mutation.mutate({ paymentId: payment.id, reason }, { onSuccess: close })}
          >
            {t('payments.void')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
