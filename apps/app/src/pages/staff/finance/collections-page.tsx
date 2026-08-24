import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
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
import { feeKeys } from '~/entities/fee/query-keys'
import { formatMinorAmount } from '~/entities/fee/mappers'
import { studentKeys } from '~/entities/student/query-keys'
import { useGrantDiscount } from '~/features/finance/use-finance-mutations'
import { useI18n } from '~/i18n'
import { fetchFeeTypes } from '~/shared/api/finance'
import { fetchOverdueFees } from '~/shared/api/reporting'
import { fetchStudents } from '~/shared/api/student-lifecycle'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { FinancePageShell, FormField, QueryMessage } from './ui'

export function OverduePage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const query = useQuery({
    queryKey: feeKeys.overdue(schoolId),
    queryFn: () => fetchOverdueFees(schoolId),
    enabled: Boolean(school.schoolId),
  })
  return (
    <FinancePageShell title={t('overdue.title')} description={t('overdue.description')}>
      {query.isPending ? (
        <QueryMessage kind="loading" />
      ) : query.error ? (
        <QueryMessage kind="error" />
      ) : query.data.length ? (
        <Table aria-label={t('overdue.title')}>
          <TableColumns>
            <TableColumn id="student" isRowHeader>
              {t('finance.student')}
            </TableColumn>
            <TableColumn id="fee">{t('overdue.fee')}</TableColumn>
            <TableColumn id="date">{t('overdue.dueDate')}</TableColumn>
            <TableColumn id="amount">{t('finance.amount')}</TableColumn>
            <TableColumn id="status">{t('finance.status')}</TableColumn>
          </TableColumns>
          <TableRows items={query.data}>
            {line => (
              <TableRow id={`${line.studentId}-${line.scheduleEntryId}`}>
                <TableCell>
                  <div className="font-medium text-fg-title">{line.studentFullName}</div>
                  <div className="text-xs text-fg-muted">{line.studentMatricule}</div>
                </TableCell>
                <TableCell>
                  {line.feeTypeName} · {line.label}
                </TableCell>
                <TableCell>{line.dueDate}</TableCell>
                <TableCell>{formatMinorAmount(line.remainingMinor, line.currency)}</TableCell>
                <TableCell>
                  <StatusBadge tone="danger">{line.status}</StatusBadge>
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

export function DerogationsPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const fees = useQuery({
    queryKey: feeKeys.list(schoolId),
    queryFn: () => fetchFeeTypes(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const students = useQuery({
    queryKey: studentKeys.list(schoolId, { page: 1, perPage: 100 }),
    queryFn: () => fetchStudents(schoolId, { page: '1', perPage: '100', status: 'active' }),
    enabled: Boolean(school.schoolId),
  })
  const mutation = useGrantDiscount(schoolId)
  const [form, setForm] = useState({
    feeTypeId: '',
    studentId: '',
    name: '',
    kind: 'percentage' as 'percentage' | 'fixed',
    value: '',
  })
  const discounts = (fees.data ?? []).flatMap(fee =>
    fee.discounts.map(discount => ({ ...discount, feeName: fee.name, currency: fee.currency })),
  )
  const submit = () =>
    mutation.mutate(
      {
        feeTypeId: form.feeTypeId,
        studentId: form.studentId,
        name: form.name,
        kind: form.kind,
        value: form.kind === 'fixed' ? Math.round(Number(form.value) * 100) : Number(form.value),
      },
      {
        onSuccess: () =>
          setForm({ feeTypeId: '', studentId: '', name: '', kind: 'percentage', value: '' }),
      },
    )
  return (
    <FinancePageShell title={t('derogations.title')} description={t('derogations.description')}>
      {hasSchoolPermission(school, 'finance.manage') ? (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-fg-title">{t('derogations.create')}</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <FormField label={t('derogations.fee')}>
              <Select
                selectedKey={form.feeTypeId || null}
                onSelectionChange={key => setForm({ ...form, feeTypeId: String(key) })}
              >
                <SelectTrigger />
                <SelectContent>
                  {(fees.data ?? []).map(fee => (
                    <SelectItem key={fee.id} id={fee.id}>
                      {fee.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label={t('finance.student')}>
              <Select
                selectedKey={form.studentId || null}
                onSelectionChange={key => setForm({ ...form, studentId: String(key) })}
              >
                <SelectTrigger />
                <SelectContent>
                  {(students.data?.data ?? []).map(student => (
                    <SelectItem key={student.id} id={student.id}>
                      {student.firstName} {student.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label={t('fees.name')}>
              <Input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.currentTarget.value })}
              />
            </FormField>
            <FormField label={t('derogations.kind')}>
              <Select
                selectedKey={form.kind}
                onSelectionChange={key =>
                  setForm({ ...form, kind: String(key) as typeof form.kind })
                }
              >
                <SelectTrigger />
                <SelectContent>
                  <SelectItem id="percentage">{t('derogations.percentage')}</SelectItem>
                  <SelectItem id="fixed">{t('derogations.fixed')}</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label={t('derogations.value')}>
              <Input
                type="number"
                min="0"
                value={form.value}
                onChange={e => setForm({ ...form, value: e.currentTarget.value })}
              />
            </FormField>
          </div>
          {mutation.error ? (
            <p className="mt-3 text-sm text-danger">{mutation.error.message}</p>
          ) : null}
          <div className="mt-4 flex justify-end">
            <Button
              variant="solid"
              intent="primary"
              isDisabled={
                !form.feeTypeId ||
                !form.studentId ||
                !form.name ||
                !Number(form.value) ||
                mutation.isPending
              }
              onPress={submit}
            >
              {t('derogations.create')}
            </Button>
          </div>
        </Card>
      ) : null}
      {fees.isPending ? (
        <QueryMessage kind="loading" />
      ) : fees.error ? (
        <QueryMessage kind="error" />
      ) : discounts.length ? (
        <Table aria-label={t('derogations.title')}>
          <TableColumns>
            <TableColumn id="name" isRowHeader>
              {t('fees.name')}
            </TableColumn>
            <TableColumn id="fee">{t('derogations.fee')}</TableColumn>
            <TableColumn id="kind">{t('derogations.kind')}</TableColumn>
            <TableColumn id="value">{t('derogations.value')}</TableColumn>
            <TableColumn id="status">{t('finance.status')}</TableColumn>
          </TableColumns>
          <TableRows items={discounts}>
            {discount => (
              <TableRow id={discount.id}>
                <TableCell>{discount.name}</TableCell>
                <TableCell>{discount.feeName}</TableCell>
                <TableCell>{discount.kind}</TableCell>
                <TableCell>
                  {discount.kind === 'percentage'
                    ? `${discount.value}%`
                    : formatMinorAmount(discount.value, discount.currency)}
                </TableCell>
                <TableCell>
                  <StatusBadge tone={discount.active ? 'success' : 'info'}>
                    {discount.active ? 'Actif' : 'Inactif'}
                  </StatusBadge>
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
