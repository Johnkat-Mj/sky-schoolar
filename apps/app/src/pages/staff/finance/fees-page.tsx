import { useState } from 'react'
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
import { feeKeys } from '~/entities/fee/query-keys'
import type { FeeType } from '~/entities/fee/types'
import { formatMinorAmount } from '~/entities/fee/mappers'
import { useSaveFeeType } from '~/features/finance/use-finance-mutations'
import { useI18n } from '~/i18n'
import { fetchFeeTypes } from '~/shared/api/finance'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { FinancePageShell, FormField, QueryMessage } from './ui'

export function FeesPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const query = useQuery({
    queryKey: feeKeys.list(schoolId),
    queryFn: () => fetchFeeTypes(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const canManage = hasSchoolPermission(school, 'finance.manage')
  return (
    <FinancePageShell
      title={t('fees.title')}
      description={t('fees.description')}
      action={canManage ? <FeeModal schoolId={schoolId} /> : undefined}
    >
      {query.isPending ? (
        <QueryMessage kind="loading" />
      ) : query.error ? (
        <QueryMessage kind="error" />
      ) : query.data.length ? (
        <FeesTable fees={query.data} />
      ) : (
        <QueryMessage kind="empty" />
      )}
    </FinancePageShell>
  )
}

function FeesTable({ fees }: { fees: FeeType[] }) {
  const { t } = useI18n()
  return (
    <Table aria-label={t('fees.title')}>
      <TableColumns>
        <TableColumn id="fee" isRowHeader>
          {t('fees.name')}
        </TableColumn>
        <TableColumn id="amount">{t('finance.amount')}</TableColumn>
        <TableColumn id="scope">{t('fees.assignments')}</TableColumn>
        <TableColumn id="schedule">{t('fees.schedule')}</TableColumn>
        <TableColumn id="status">{t('finance.status')}</TableColumn>
      </TableColumns>
      <TableRows items={fees}>
        {fee => (
          <TableRow id={fee.id}>
            <TableCell>
              <div className="font-medium text-fg-title">{fee.name}</div>
              <div className="text-xs text-fg-muted">
                {fee.code} · {fee.category}
              </div>
            </TableCell>
            <TableCell>{formatMinorAmount(fee.defaultAmountMinor, fee.currency)}</TableCell>
            <TableCell>{fee.assignments.length}</TableCell>
            <TableCell>{fee.schedule.length}</TableCell>
            <TableCell>
              <StatusBadge tone={fee.active ? 'success' : 'info'}>
                {fee.active ? 'Actif' : 'Inactif'}
              </StatusBadge>
            </TableCell>
          </TableRow>
        )}
      </TableRows>
    </Table>
  )
}

function FeeModal({ schoolId }: { schoolId: string }) {
  const { t } = useI18n()
  const mutation = useSaveFeeType(schoolId)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    code: '',
    name: '',
    category: 'tuition',
    frequency: 'monthly',
    amount: '',
    currency: 'USD',
  })
  const submit = () =>
    mutation.mutate(
      {
        id: null,
        body: {
          code: form.code,
          name: form.name,
          category: form.category,
          frequency: form.frequency,
          defaultAmountMinor: Math.round(Number(form.amount) * 100),
          currency: form.currency,
          mandatory: true,
        },
      },
      { onSuccess: () => setOpen(false) },
    )
  return (
    <Modal isOpen={open} onOpenChange={setOpen}>
      <Button variant="solid" intent="primary" onPress={() => setOpen(true)}>
        {t('fees.create')}
      </Button>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>{t('fees.create')}</ModalTitle>
        </ModalHeader>
        <ModalBody className="space-y-4">
          <FormField label={t('fees.code')}>
            <Input
              value={form.code}
              onChange={e => setForm({ ...form, code: e.currentTarget.value.toUpperCase() })}
            />
          </FormField>
          <FormField label={t('fees.name')}>
            <Input
              value={form.name}
              onChange={e => setForm({ ...form, name: e.currentTarget.value })}
            />
          </FormField>
          <FormField label={t('fees.category')}>
            <Input
              value={form.category}
              onChange={e => setForm({ ...form, category: e.currentTarget.value })}
            />
          </FormField>
          <FormField label={t('fees.frequency')}>
            <Select
              selectedKey={form.frequency}
              onSelectionChange={key => setForm({ ...form, frequency: String(key) })}
            >
              <SelectTrigger />
              <SelectContent>
                <SelectItem id="monthly">Mensuel</SelectItem>
                <SelectItem id="once">Unique</SelectItem>
                <SelectItem id="annual">Annuel</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label={t('finance.amount')}>
              <Input
                type="number"
                min="0"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.currentTarget.value })}
              />
            </FormField>
            <FormField label={t('fees.currency')}>
              <Input
                value={form.currency}
                maxLength={3}
                onChange={e => setForm({ ...form, currency: e.currentTarget.value.toUpperCase() })}
              />
            </FormField>
          </div>
          {mutation.error ? <p className="text-sm text-danger">{mutation.error.message}</p> : null}
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" intent="gray" onPress={() => setOpen(false)}>
            {t('finance.cancel')}
          </Button>
          <Button
            variant="solid"
            intent="primary"
            isDisabled={!form.code || !form.name || !Number(form.amount) || mutation.isPending}
            onPress={submit}
          >
            {t('finance.save')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
