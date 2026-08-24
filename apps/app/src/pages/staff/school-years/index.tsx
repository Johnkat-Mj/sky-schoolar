import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { Button } from '@schoolar/ui/jk/button'
import { Input, Label } from '@schoolar/ui/jk/input'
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

import { academicKeys } from '~/entities/academic/query-keys'
import type { SchoolYear } from '~/entities/academic/types'
import {
  useActivateSchoolYear,
  useSaveSchoolYear,
} from '~/features/academics/manage-academics/use-academic-mutations'
import { useI18n } from '~/i18n'
import { fetchSchoolYears } from '~/shared/api/academics'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'

export function SchoolYearsPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const canManage = hasSchoolPermission(school, 'academics.manage')
  const query = useQuery({
    queryKey: academicKeys.years(schoolId),
    queryFn: () => fetchSchoolYears(schoolId),
    enabled: Boolean(school.schoolId),
  })
  const activate = useActivateSchoolYear(schoolId)
  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {t('academic.eyebrow')}
          </p>
          <h1 className="mt-1 text-xl font-semibold text-fg-title">{t('academic.years.title')}</h1>
          <p className="mt-1 text-sm text-fg-muted">{t('academic.years.description')}</p>
        </div>
        {canManage ? <SchoolYearModal schoolId={schoolId} /> : null}
      </header>
      {query.isPending ? (
        <Message value={t('academic.loading')} />
      ) : query.error ? (
        <Message value={t('academic.error')} />
      ) : !query.data?.length ? (
        <Message value={t('academic.empty')} />
      ) : (
        <Table aria-label={t('academic.years.title')}>
          <TableColumns>
            <TableColumn id="name" isRowHeader>
              {t('academic.name')}
            </TableColumn>
            <TableColumn id="dates">{t('academic.dates')}</TableColumn>
            <TableColumn id="status">{t('academic.status')}</TableColumn>
            <TableColumn id="actions">{t('academic.actions')}</TableColumn>
          </TableColumns>
          <TableRows items={query.data}>
            {year => (
              <TableRow id={year.id}>
                <TableCell>
                  <span className="font-medium text-fg-title">{year.name}</span>
                </TableCell>
                <TableCell className="text-sm text-fg-muted">
                  {year.startDate} · {year.endDate}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    tone={
                      year.status === 'active'
                        ? 'success'
                        : year.status === 'draft'
                          ? 'warning'
                          : 'neutral'
                    }
                  >
                    {t(`academic.yearStatus.${year.status}`)}
                  </StatusBadge>
                </TableCell>
                <TableCell>
                  {canManage ? (
                    <div className="flex gap-2">
                      <SchoolYearModal schoolId={schoolId} year={year} />
                      {year.status !== 'active' ? (
                        <Button
                          size="sm"
                          variant="solid"
                          intent="primary"
                          isDisabled={activate.isPending}
                          onPress={() => activate.mutate(year.id)}
                        >
                          {t('academic.activate')}
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </TableCell>
              </TableRow>
            )}
          </TableRows>
        </Table>
      )}
    </section>
  )
}

function SchoolYearModal({ schoolId, year }: { schoolId: string; year?: SchoolYear }) {
  const { t } = useI18n()
  const mutation = useSaveSchoolYear(schoolId)
  const [name, setName] = useState(year?.name ?? '')
  const [startDate, setStartDate] = useState(year?.startDate ?? '')
  const [endDate, setEndDate] = useState(year?.endDate ?? '')
  return (
    <Modal>
      <Button variant={year ? 'outline' : 'solid'} intent={year ? 'gray' : 'primary'} size="sm">
        {year ? t('academic.edit') : t('academic.create')}
      </Button>
      <ModalContent size="md" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalTitle>{year ? t('academic.edit') : t('academic.create')}</ModalTitle>
            </ModalHeader>
            <ModalBody className="space-y-3">
              <Field label={t('academic.name')} value={name} onChange={setName} />
              <Field
                label={t('academic.startDate')}
                type="date"
                value={startDate}
                onChange={setStartDate}
              />
              <Field
                label={t('academic.endDate')}
                type="date"
                value={endDate}
                onChange={setEndDate}
              />
              {mutation.error ? (
                <p className="text-sm text-destructive">{mutation.error.message}</p>
              ) : null}
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                {t('academic.cancel')}
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                isDisabled={mutation.isPending || !name || !startDate || !endDate}
                onPress={() =>
                  mutation.mutate(
                    { id: year?.id ?? null, body: { name, startDate, endDate } },
                    { onSuccess: close },
                  )
                }
              >
                {t('academic.save')}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function Field({
  label,
  value,
  onChange,
  type,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input
        className="mt-1 w-full"
        type={type}
        value={value}
        onChange={event => onChange(event.currentTarget.value)}
      />
    </div>
  )
}
function Message({ value }: { value: string }) {
  return <p className="p-10 text-center text-sm text-fg-muted">{value}</p>
}
