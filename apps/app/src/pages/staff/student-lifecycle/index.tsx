import { useDeferredValue, useState } from 'react'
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
import { studentKeys } from '~/entities/student/query-keys'
import type { Student } from '~/entities/student/types'
import { guardianKeys } from '~/entities/guardian/query-keys'
import type { Guardian } from '~/entities/guardian/types'
import { enrollmentKeys } from '~/entities/enrollment/query-keys'
import type { Enrollment, EnrollmentRequestType, Paginated } from '~/entities/enrollment/types'
import {
  useDeleteGuardian,
  useLifecycleMutation,
  useTransitionEnrollment,
} from '~/features/student-lifecycle/use-student-lifecycle-mutations'
import { useI18n } from '~/i18n'
import type { TranslationKey } from '~/i18n/dictionaries'
import {
  fetchEnrollment,
  fetchEnrollments,
  fetchGuardian,
  fetchGuardians,
  fetchStudent,
  fetchStudents,
} from '~/shared/api/student-lifecycle'
import { fetchAcademicResource, fetchSchoolYears } from '~/shared/api/academics'
import { academicKeys } from '~/entities/academic/query-keys'
import type { AcademicClass } from '~/entities/academic/types'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { useUrlFilter } from '~/shared/lib/use-url-filter'

type DirectoryKind = 'students' | 'guardians' | 'enrollments'

export function StudentLifecyclePage({
  kind,
  initialStatus,
  initialType,
}: {
  kind: DirectoryKind
  initialStatus?: string
  initialType?: EnrollmentRequestType
}) {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId ?? 'none'
  const canManage = hasSchoolPermission(school, 'students.manage')
  const [search, setSearch] = useUrlFilter('q')
  const deferredSearch = useDeferredValue(search)
  const [page, setPage] = useUrlFilter('page', '1')
  const [selectedId, setSelectedId] = useUrlFilter('id')
  const filters = {
    page,
    perPage: '20',
    ...(deferredSearch ? { search: deferredSearch } : {}),
    ...(kind === 'enrollments' && initialStatus
      ? { status: initialStatus === 'incomplete' ? 'draft' : initialStatus }
      : {}),
    ...(kind === 'enrollments' && initialType ? { requestType: initialType } : {}),
  }
  const query = useQuery<Paginated<Student | Guardian | Enrollment>>({
    queryKey:
      kind === 'students'
        ? studentKeys.list(schoolId, filters)
        : kind === 'guardians'
          ? guardianKeys.list(schoolId, filters)
          : enrollmentKeys.list(schoolId, filters),
    queryFn: async () => {
      if (kind === 'students') return fetchStudents(schoolId, filters)
      if (kind === 'guardians') return fetchGuardians(schoolId, filters)
      return fetchEnrollments(schoolId, filters)
    },
    enabled: Boolean(school.schoolId),
  })
  const rows = query.data?.data ?? []
  const meta = query.data?.meta
  return (
    <section className="min-h-0 flex-1 overflow-auto bg-background">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface-background px-4 py-5 lg:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">
            {t('lifecycle.eyebrow')}
          </p>
          <h1 className="mt-1 text-xl font-semibold text-fg-title">
            {t(`lifecycle.${kind}.title` as TranslationKey)}
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            {t(`lifecycle.${kind}.description` as TranslationKey)}
          </p>
        </div>
        {canManage ? <LifecycleModal kind={kind} schoolId={schoolId} /> : null}
      </header>
      <div className="border-b border-border px-4 py-3 lg:px-6">
        <Input
          className="w-full"
          aria-label={t('lifecycle.search')}
          placeholder={t('lifecycle.search')}
          value={search}
          onChange={event => {
            setSearch(event.currentTarget.value)
            setPage('1')
          }}
        />
      </div>
      {query.isPending ? (
        <Message text={t('lifecycle.loading')} />
      ) : query.error ? (
        <Message text={t('lifecycle.error')} />
      ) : rows.length ? (
        <DirectoryTable
          kind={kind}
          rows={rows as never[]}
          schoolId={schoolId}
          canManage={canManage}
          onSelect={setSelectedId}
        />
      ) : (
        <Message text={t('lifecycle.empty')} />
      )}{' '}
      {meta ? (
        <Pagination
          page={meta.currentPage}
          lastPage={meta.lastPage}
          total={meta.total}
          setPage={value => setPage(String(value))}
        />
      ) : null}
      {selectedId ? (
        <PersistentDetail
          kind={kind}
          schoolId={schoolId}
          id={selectedId}
          close={() => setSelectedId('')}
          canManage={canManage}
        />
      ) : null}
    </section>
  )
}

function DirectoryTable({
  kind,
  rows,
  schoolId,
  canManage,
  onSelect,
}: {
  kind: DirectoryKind
  rows: Array<Student | Guardian | Enrollment>
  schoolId: string
  canManage: boolean
  onSelect: (id: string) => void
}) {
  const { t } = useI18n()
  const transition = useTransitionEnrollment(schoolId)
  const removeGuardian = useDeleteGuardian(schoolId)
  return (
    <Table aria-label={t(`lifecycle.${kind}.title` as TranslationKey)}>
      <TableColumns>
        <TableColumn id="name" isRowHeader>
          {t('lifecycle.name')}
        </TableColumn>
        <TableColumn id="detail">{t('lifecycle.details')}</TableColumn>
        <TableColumn id="status">{t('lifecycle.status')}</TableColumn>
        <TableColumn id="actions">{t('lifecycle.actions')}</TableColumn>
      </TableColumns>
      <TableRows items={rows}>
        {row => {
          const isStudent = kind === 'students'
          const isGuardian = kind === 'guardians'
          const enrollment = row as Enrollment
          const name = isStudent
            ? `${(row as Student).firstName} ${(row as Student).lastName}`
            : isGuardian
              ? (row as Guardian).fullName
              : enrollment.student
                ? `${enrollment.student.firstName} ${enrollment.student.lastName}`
                : enrollment.id
          const detail = isStudent
            ? (row as Student).matricule
            : isGuardian
              ? ((row as Guardian).phone ?? t('lifecycle.noValue'))
              : (enrollment.class?.name ?? t('lifecycle.noValue'))
          const status = isStudent
            ? (row as Student).status
            : isGuardian
              ? 'active'
              : enrollment.status
          return (
            <TableRow id={row.id}>
              <TableCell>
                <button
                  type="button"
                  className="font-medium text-fg-title hover:text-primary"
                  onClick={() => onSelect(row.id)}
                >
                  {name}
                </button>
              </TableCell>
              <TableCell className="text-sm text-fg-muted">{detail}</TableCell>
              <TableCell>
                <StatusBadge
                  tone={
                    status === 'active' || status === 'validated'
                      ? 'success'
                      : status === 'rejected' || status === 'inactive'
                        ? 'danger'
                        : 'warning'
                  }
                >
                  {t(`lifecycle.status.${status}` as TranslationKey)}
                </StatusBadge>
              </TableCell>
              <TableCell>
                {canManage ? (
                  <div className="flex gap-2">
                    <LifecycleModal kind={kind} schoolId={schoolId} row={row} />
                    {kind === 'enrollments' ? (
                      <TransitionButtons
                        enrollment={enrollment}
                        pending={transition.isPending}
                        run={action => transition.mutate({ id: row.id, action })}
                      />
                    ) : null}
                    {kind === 'guardians' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        intent="gray"
                        onPress={() => removeGuardian.mutate(row.id)}
                      >
                        {t('lifecycle.delete')}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </TableCell>
            </TableRow>
          )
        }}
      </TableRows>
    </Table>
  )
}

function PersistentDetail({
  kind,
  schoolId,
  id,
  close,
}: {
  kind: DirectoryKind
  schoolId: string
  id: string
  close: () => void
  canManage: boolean
}) {
  const { t } = useI18n()
  const query = useQuery<Student | Guardian | Enrollment>({
    queryKey:
      kind === 'students'
        ? studentKeys.detail(schoolId, id)
        : kind === 'guardians'
          ? guardianKeys.detail(schoolId, id)
          : enrollmentKeys.detail(schoolId, id),
    queryFn: async () => {
      if (kind === 'students') return fetchStudent(schoolId, id)
      if (kind === 'guardians') return fetchGuardian(schoolId, id)
      return fetchEnrollment(schoolId, id)
    },
  })
  return (
    <aside className="fixed inset-y-0 right-0 z-40 w-full max-w-lg overflow-auto border-l border-border bg-background p-5 shadow-xl">
      <Button variant="ghost" intent="gray" size="sm" onPress={close}>
        {t('lifecycle.close')}
      </Button>
      {query.isPending ? (
        <Message text={t('lifecycle.loading')} />
      ) : query.error ? (
        <Message text={t('lifecycle.error')} />
      ) : (
        <dl className="mt-5 space-y-3 rounded-ui bg-surface-background p-4">
          {detailEntries(kind, query.data).map(([label, value]) => (
            <div key={label} className="border-b border-border pb-3 last:border-0">
              <dt className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                {t(label)}
              </dt>
              <dd className="mt-1 text-sm text-fg-title">{value || t('lifecycle.noValue')}</dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  )
}

function LifecycleModal({
  kind,
  schoolId,
  row,
}: {
  kind: DirectoryKind
  schoolId: string
  row?: Student | Guardian | Enrollment
}) {
  const { t } = useI18n()
  const mutation = useLifecycleMutation(
    schoolId,
    kind === 'students' ? 'student' : kind === 'guardians' ? 'guardian' : 'enrollment',
  )
  const student = row as Student | undefined
  const guardian = row as Guardian | undefined
  const enrollment = row as Enrollment | undefined
  const [firstName, setFirstName] = useState(student?.firstName ?? '')
  const [lastName, setLastName] = useState(student?.lastName ?? '')
  const [matricule, setMatricule] = useState(student?.matricule ?? '')
  const [birthDate, setBirthDate] = useState(student?.birthDate ?? '')
  const [fullName, setFullName] = useState(guardian?.fullName ?? '')
  const [phone, setPhone] = useState(guardian?.phone ?? '')
  const [email, setEmail] = useState(guardian?.email ?? '')
  const [studentId, setStudentId] = useState(enrollment?.studentId ?? '')
  const [classId, setClassId] = useState(enrollment?.classId ?? '')
  const [yearId, setYearId] = useState(enrollment?.schoolYearId ?? '')
  const students = useQuery({
    queryKey: studentKeys.list(schoolId, { page: 1 }),
    queryFn: () => fetchStudents(schoolId, { page: '1', perPage: '100' }),
    enabled: kind === 'enrollments',
  })
  const years = useQuery({
    queryKey: academicKeys.years(schoolId),
    queryFn: () => fetchSchoolYears(schoolId),
    enabled: kind === 'enrollments',
  })
  const classes = useQuery({
    queryKey: academicKeys.classes(schoolId, { schoolYearId: yearId }),
    queryFn: () =>
      fetchAcademicResource<AcademicClass>(
        schoolId,
        'classes',
        yearId ? { schoolYearId: yearId } : undefined,
      ),
    enabled: kind === 'enrollments',
  })
  return (
    <Modal>
      <Button size="sm" variant={row ? 'outline' : 'solid'} intent={row ? 'gray' : 'primary'}>
        {row ? t('lifecycle.edit') : t('lifecycle.create')}
      </Button>
      <ModalContent size="md" isBlurred>
        {({ close }) => (
          <>
            <ModalHeader>
              <ModalTitle>{row ? t('lifecycle.edit') : t('lifecycle.create')}</ModalTitle>
            </ModalHeader>
            <ModalBody className="space-y-3">
              {kind === 'students' ? (
                <>
                  <Field label={t('lifecycle.firstName')} value={firstName} set={setFirstName} />
                  <Field label={t('lifecycle.lastName')} value={lastName} set={setLastName} />
                  <Field label={t('lifecycle.matricule')} value={matricule} set={setMatricule} />
                  <Field
                    label={t('lifecycle.birthDate')}
                    type="date"
                    value={birthDate}
                    set={setBirthDate}
                  />
                </>
              ) : kind === 'guardians' ? (
                <>
                  <Field label={t('lifecycle.fullName')} value={fullName} set={setFullName} />
                  <Field label={t('lifecycle.phone')} value={phone} set={setPhone} />
                  <Field label={t('lifecycle.email')} type="email" value={email} set={setEmail} />
                </>
              ) : (
                <>
                  <Choice
                    label={t('lifecycle.student')}
                    value={studentId}
                    set={setStudentId}
                    items={(students.data?.data ?? []).map(item => ({
                      id: item.id,
                      name: `${item.firstName} ${item.lastName}`,
                    }))}
                  />
                  <Choice
                    label={t('lifecycle.schoolYear')}
                    value={yearId}
                    set={setYearId}
                    items={years.data ?? []}
                  />
                  <Choice
                    label={t('lifecycle.class')}
                    value={classId}
                    set={setClassId}
                    items={classes.data ?? []}
                  />
                </>
              )}
              {mutation.error ? (
                <p className="text-sm text-destructive">{mutation.error.message}</p>
              ) : null}
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" intent="gray" size="sm" onPress={close}>
                {t('lifecycle.cancel')}
              </Button>
              <Button
                variant="solid"
                intent="primary"
                size="sm"
                isDisabled={mutation.isPending}
                onPress={() => {
                  const body =
                    kind === 'students'
                      ? {
                          firstName,
                          lastName,
                          matricule,
                          birthDate,
                          gender: student?.gender ?? 'F',
                          birthPlace: student?.birthPlace ?? null,
                        }
                      : kind === 'guardians'
                        ? { fullName, phone: phone || null, email: email || null }
                        : row
                          ? { classId }
                          : { studentId, classId, schoolYearId: yearId, requestType: 'new' }
                  mutation.mutate({ id: row?.id ?? null, body }, { onSuccess: close })
                }}
              >
                {t('lifecycle.save')}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

function TransitionButtons({
  enrollment,
  pending,
  run,
}: {
  enrollment: Enrollment
  pending: boolean
  run: (action: string) => void
}) {
  const { t } = useI18n()
  const action =
    enrollment.status === 'draft'
      ? 'submit'
      : enrollment.status === 'pending'
        ? 'validate'
        : enrollment.status === 'validated'
          ? 'activate'
          : null
  const canReject = ['draft', 'pending', 'validated'].includes(enrollment.status)
  return (
    <div className="flex gap-2">
      {action ? (
        <Button
          size="sm"
          variant="solid"
          intent="primary"
          isDisabled={pending}
          onPress={() => run(action)}
        >
          {t(`lifecycle.action.${action}` as TranslationKey)}
        </Button>
      ) : null}
      {canReject ? (
        <Button
          size="sm"
          variant="outline"
          intent="gray"
          isDisabled={pending}
          onPress={() => run('reject')}
        >
          {t('lifecycle.action.reject')}
        </Button>
      ) : null}
    </div>
  )
}

function detailEntries(
  kind: DirectoryKind,
  row: Student | Guardian | Enrollment,
): Array<[TranslationKey, string]> {
  if (kind === 'students') {
    const item = row as Student
    return [
      ['lifecycle.matricule', item.matricule],
      ['lifecycle.name', `${item.firstName} ${item.lastName}`],
      ['lifecycle.birthDate', `${item.birthDate}${item.birthPlace ? ` · ${item.birthPlace}` : ''}`],
      [
        'lifecycle.guardians',
        item.guardians.map(value => `${value.fullName} (${value.relation})`).join(', '),
      ],
    ]
  }
  if (kind === 'guardians') {
    const item = row as Guardian
    return [
      ['lifecycle.fullName', item.fullName],
      ['lifecycle.phone', item.phone ?? ''],
      ['lifecycle.email', item.email ?? ''],
      [
        'lifecycle.students',
        item.students.map(value => `${value.firstName} ${value.lastName}`).join(', '),
      ],
    ]
  }
  const item = row as Enrollment
  return [
    ['lifecycle.reference', item.publicReference ?? item.id],
    ['lifecycle.student', item.student ? `${item.student.firstName} ${item.student.lastName}` : ''],
    ['lifecycle.class', item.class?.name ?? ''],
    ['lifecycle.status', item.status],
    ['lifecycle.note', item.note ?? ''],
  ]
}
function Field({
  label,
  value,
  set,
  type,
}: {
  label: string
  value: string
  set: (value: string) => void
  type?: string
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input
        className="mt-1 w-full"
        type={type}
        value={value}
        onChange={event => set(event.currentTarget.value)}
      />
    </div>
  )
}
function Choice({
  label,
  value,
  set,
  items,
}: {
  label: string
  value: string
  set: (value: string) => void
  items: Array<{ id: string; name: string }>
}) {
  return (
    <Select
      aria-label={label}
      selectedKey={value || 'none'}
      onSelectionChange={key => set(String(key) === 'none' ? '' : String(key))}
    >
      <SelectTrigger className="w-full" />
      <SelectContent>
        <SelectItem id="none">{label}</SelectItem>
        {items.map(item => (
          <SelectItem key={item.id} id={item.id}>
            {item.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
function Pagination({
  page,
  lastPage,
  total,
  setPage,
}: {
  page: number
  lastPage: number
  total: number
  setPage: (page: number) => void
}) {
  const { t } = useI18n()
  return (
    <footer className="flex items-center justify-between border-t border-border px-4 py-3">
      <span className="text-xs text-fg-muted">
        {total} {t('lifecycle.results')}
      </span>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          intent="gray"
          isDisabled={page <= 1}
          onPress={() => setPage(page - 1)}
        >
          {t('lifecycle.previous')}
        </Button>
        <Button
          size="sm"
          variant="outline"
          intent="gray"
          isDisabled={page >= lastPage}
          onPress={() => setPage(page + 1)}
        >
          {t('lifecycle.next')}
        </Button>
      </div>
    </footer>
  )
}
function Message({ text }: { text: string }) {
  return <p className="p-10 text-center text-sm text-fg-muted">{text}</p>
}
