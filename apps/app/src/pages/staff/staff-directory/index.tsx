import { useDeferredValue, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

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
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import {
  Table,
  TableCell,
  TableColumn,
  TableColumns,
  TableRow,
  TableRows,
} from '@schoolar/ui/jk/table'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import { staffKeys } from '~/entities/staff/query-keys'
import type { StaffKind, StaffMember, StaffStatus } from '~/entities/staff/types'
import {
  useCreateStaffAssignment,
  useDeleteStaffAssignment,
  useDeleteStaffMember,
  useSaveStaffMember,
} from '~/features/staff/manage-staff/use-staff-mutations'
import { useI18n } from '~/i18n'
import type { TranslationKey } from '~/i18n/dictionaries'
import { fetchStaff } from '~/shared/api/staff'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { useUrlFilter } from '~/shared/lib/use-url-filter'

const statusTone: Record<StaffStatus, StatusBadgeTone> = {
  active: 'success',
  on_leave: 'warning',
  inactive: 'neutral',
}

export function StaffDirectoryPage({
  initialKind,
  staffId,
  assignmentsOnly = false,
}: {
  initialKind?: StaffKind
  staffId?: string
  assignmentsOnly?: boolean
}) {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const canManage = hasSchoolPermission(school, 'staff.manage')
  const [search, setSearch] = useUrlFilter('q')
  const deferredSearch = useDeferredValue(search)
  const [status, setStatus] = useUrlFilter('status', 'all')
  const [kind, setKind] = useUrlFilter('kind', initialKind ?? 'all')
  const filters = {
    ...(initialKind || kind !== 'all' ? { kind: (initialKind ?? kind) as StaffKind } : {}),
    ...(status !== 'all' ? { status: status as StaffStatus } : {}),
    ...(deferredSearch.trim() ? { search: deferredSearch.trim() } : {}),
  }
  const query = useQuery({
    queryKey: staffKeys.list(schoolId, filters),
    queryFn: () => fetchStaff(schoolId, filters),
    enabled: Boolean(school.schoolId),
  })
  const member = staffId ? query.data?.find(item => item.id === staffId) : undefined

  if (staffId)
    return (
      <StaffDetail
        member={member}
        isPending={query.isPending}
        canManage={canManage}
        schoolId={schoolId}
      />
    )

  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {t('staff.eyebrow')}
          </p>
          <h1 className="mt-1 text-xl font-semibold text-fg-title">
            {assignmentsOnly ? t('staff.assignments.title') : t('staff.title')}
          </h1>
          <p className="mt-1 text-sm text-fg-muted">{t('staff.description')}</p>
        </div>
        {canManage && !assignmentsOnly ? <StaffModal schoolId={schoolId} /> : null}
      </header>
      <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3 lg:px-6">
        <Input
          aria-label={t('staff.search')}
          className="min-w-56 flex-1"
          value={search}
          onChange={event => setSearch(event.currentTarget.value)}
          placeholder={t('staff.search')}
        />
        {!initialKind ? (
          <Choice
            label={t('staff.kind')}
            value={kind}
            onChange={setKind}
            choices={['teacher', 'administrative', 'finance', 'support']}
          />
        ) : null}
        <Choice
          label={t('staff.status')}
          value={status}
          onChange={setStatus}
          choices={['active', 'on_leave', 'inactive']}
        />
      </div>
      {query.isPending ? (
        <Message value={t('staff.loading')} />
      ) : query.error ? (
        <Message value={t('staff.error')} />
      ) : !query.data?.length ? (
        <Message value={t('staff.empty')} />
      ) : (
        <Table aria-label={t('staff.title')}>
          <TableColumns>
            <TableColumn id="member" isRowHeader>
              {t('staff.member')}
            </TableColumn>
            <TableColumn id="kind">{t('staff.kind')}</TableColumn>
            <TableColumn id="assignments">{t('staff.assignments')}</TableColumn>
            <TableColumn id="status">{t('staff.status')}</TableColumn>
            <TableColumn id="actions">{t('staff.actions')}</TableColumn>
          </TableColumns>
          <TableRows items={query.data}>
            {item => (
              <StaffRow
                key={item.id}
                member={item}
                canManage={canManage}
                schoolId={schoolId}
                assignmentsOnly={assignmentsOnly}
              />
            )}
          </TableRows>
        </Table>
      )}
    </section>
  )
}

function StaffRow({
  member,
  canManage,
  schoolId,
  assignmentsOnly,
}: {
  member: StaffMember
  canManage: boolean
  schoolId: string
  assignmentsOnly: boolean
}) {
  const { t } = useI18n()
  const { schoolSlug } = useActiveSchool()
  const remove = useDeleteStaffMember(schoolId)
  return (
    <TableRow id={member.id}>
      <TableCell>
        <div>
          <Link
            to="/$school/staff/$id"
            params={{ school: schoolSlug, id: member.id }}
            className="font-medium text-fg-title hover:text-primary"
          >
            {member.fullName}
          </Link>
          <p className="text-xs text-fg-muted">{member.functionTitle}</p>
        </div>
      </TableCell>
      <TableCell>{t(`staff.kind.${member.kind}`)}</TableCell>
      <TableCell>
        <span className="text-sm text-fg-muted">{member.assignments.length}</span>
      </TableCell>
      <TableCell>
        <StatusBadge tone={statusTone[member.status]}>
          {t(`staff.status.${member.status}`)}
        </StatusBadge>
      </TableCell>
      <TableCell>
        <div className="flex gap-2">
          {canManage ? <AssignmentModal schoolId={schoolId} member={member} /> : null}
          {canManage && !assignmentsOnly ? (
            <>
              <StaffModal schoolId={schoolId} member={member} />
              <Button
                size="sm"
                variant="outline"
                intent="gray"
                isDisabled={remove.isPending}
                onPress={() => remove.mutate(member.id)}
              >
                {t('staff.delete')}
              </Button>
            </>
          ) : null}
        </div>
      </TableCell>
    </TableRow>
  )
}

function StaffDetail({
  member,
  isPending,
  canManage,
  schoolId,
}: {
  member?: StaffMember
  isPending: boolean
  canManage: boolean
  schoolId: string
}) {
  const { t } = useI18n()
  const { schoolSlug } = useActiveSchool()
  const removeAssignment = useDeleteStaffAssignment(schoolId)
  if (isPending) return <Message value={t('staff.loading')} />
  if (!member) return <Message value={t('staff.notFound')} />
  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <Link
          to="/$school/staff"
          params={{ school: schoolSlug }}
          className="text-sm font-medium text-fg-muted hover:text-fg-title"
        >
          {t('staff.back')}
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-fg-title">{member.fullName}</h1>
            <p className="text-sm text-fg-muted">
              {member.functionTitle} · {t(`staff.kind.${member.kind}`)}
            </p>
          </div>
          {canManage ? (
            <div className="flex gap-2">
              <AssignmentModal schoolId={schoolId} member={member} />
              <StaffModal schoolId={schoolId} member={member} />
            </div>
          ) : null}
        </div>
      </header>
      <div className="grid gap-4 p-4 lg:grid-cols-[1fr_2fr] lg:p-6">
        <article className="rounded-ui border border-border p-4">
          <h2 className="font-semibold text-fg-title">{t('staff.contact')}</h2>
          <p className="mt-3 text-sm text-fg-muted">{member.email ?? t('staff.noValue')}</p>
          <p className="mt-1 text-sm text-fg-muted">{member.phone ?? t('staff.noValue')}</p>
          <p className="mt-4 text-xs text-fg-muted">
            {t('staff.hired')} {member.hireDate}
          </p>
        </article>
        <article className="rounded-ui border border-border p-4">
          <h2 className="font-semibold text-fg-title">{t('staff.assignments.title')}</h2>
          <div className="mt-3 space-y-2">
            {member.assignments.length ? (
              member.assignments.map(assignment => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between rounded-lg bg-surface-background p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-fg-title">{assignment.label}</p>
                    <p className="text-xs text-fg-muted">
                      {assignment.scope} · {assignment.startDate}
                    </p>
                  </div>
                  {canManage ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      intent="gray"
                      isDisabled={removeAssignment.isPending}
                      onPress={() =>
                        removeAssignment.mutate({
                          staffMemberId: member.id,
                          assignmentId: assignment.id,
                        })
                      }
                    >
                      {t('staff.delete')}
                    </Button>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="text-sm text-fg-muted">{t('staff.noAssignments')}</p>
            )}
          </div>
        </article>
      </div>
    </section>
  )
}

function StaffModal({ schoolId, member }: { schoolId: string; member?: StaffMember }) {
  const { t } = useI18n()
  const mutation = useSaveStaffMember(schoolId)
  const [fullName, setFullName] = useState(member?.fullName ?? '')
  const [kind, setKind] = useState(member?.kind ?? 'teacher')
  const [title, setTitle] = useState(member?.functionTitle ?? '')
  const [email, setEmail] = useState(member?.email ?? '')
  const [phone, setPhone] = useState(member?.phone ?? '')
  const [hireDate, setHireDate] = useState(member?.hireDate ?? '')
  const [status, setStatus] = useState(member?.status ?? 'active')
  return (
    <Modal>
      <Button size="sm" variant={member ? 'outline' : 'solid'} intent={member ? 'gray' : 'primary'}>
        {member ? t('staff.edit') : t('staff.create')}
      </Button>
      <ModalContent size="md" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalTitle>{member ? t('staff.edit') : t('staff.create')}</ModalTitle>
            </ModalHeader>
            <ModalBody className="space-y-3">
              <Field label={t('staff.fullName')} value={fullName} onChange={setFullName} />
              <Choice
                label={t('staff.kind')}
                value={kind}
                onChange={value => setKind(value as StaffKind)}
                choices={['teacher', 'administrative', 'finance', 'support']}
                includeAll={false}
              />
              <Field label={t('staff.functionTitle')} value={title} onChange={setTitle} />
              <Field label={t('staff.email')} type="email" value={email} onChange={setEmail} />
              <Field label={t('staff.phone')} value={phone} onChange={setPhone} />
              <Field
                label={t('staff.hireDate')}
                type="date"
                value={hireDate}
                onChange={setHireDate}
              />
              {member ? (
                <Choice
                  label={t('staff.status')}
                  value={status}
                  onChange={value => setStatus(value as StaffStatus)}
                  choices={['active', 'on_leave', 'inactive']}
                  includeAll={false}
                />
              ) : null}
              {mutation.error ? (
                <p className="text-sm text-destructive">{mutation.error.message}</p>
              ) : null}
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                {t('staff.cancel')}
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                isDisabled={mutation.isPending || !fullName.trim() || !title.trim() || !hireDate}
                onPress={() =>
                  mutation.mutate(
                    {
                      id: member?.id ?? null,
                      body: {
                        fullName,
                        kind,
                        functionTitle: title,
                        email: email || null,
                        phone: phone || null,
                        hireDate,
                        ...(member ? { status } : {}),
                      },
                    },
                    { onSuccess: close },
                  )
                }
              >
                {t('staff.save')}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function AssignmentModal({ schoolId, member }: { schoolId: string; member: StaffMember }) {
  const { t } = useI18n()
  const mutation = useCreateStaffAssignment(schoolId)
  const [label, setLabel] = useState('')
  const [scope, setScope] = useState('')
  const [startDate, setStartDate] = useState('')
  return (
    <Modal>
      <Button size="sm" variant="outline" intent="gray">
        {t('staff.assign')}
      </Button>
      <ModalContent size="md" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalTitle>{t('staff.assignments.create')}</ModalTitle>
            </ModalHeader>
            <ModalBody className="space-y-3">
              <Field label={t('staff.assignmentLabel')} value={label} onChange={setLabel} />
              <Field label={t('staff.assignmentScope')} value={scope} onChange={setScope} />
              <Field
                label={t('staff.startDate')}
                type="date"
                value={startDate}
                onChange={setStartDate}
              />
              {mutation.error ? (
                <p className="text-sm text-destructive">{mutation.error.message}</p>
              ) : null}
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                {t('staff.cancel')}
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                isDisabled={mutation.isPending || !label || !scope || !startDate}
                onPress={() =>
                  mutation.mutate(
                    { staffMemberId: member.id, body: { label, scope, startDate } },
                    { onSuccess: close },
                  )
                }
              >
                {t('staff.save')}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function Choice({
  label,
  value,
  onChange,
  choices,
  includeAll = true,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  choices: string[]
  includeAll?: boolean
}) {
  const { t } = useI18n()
  return (
    <Select aria-label={label} selectedKey={value} onSelectionChange={key => onChange(String(key))}>
      <SelectTrigger className="min-w-40" />
      <SelectContent>
        {includeAll ? <SelectItem id="all">{t('staff.all')}</SelectItem> : null}
        {choices.map(choice => (
          <SelectItem key={choice} id={choice}>
            {t(`staff.choice.${choice}` as TranslationKey)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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
