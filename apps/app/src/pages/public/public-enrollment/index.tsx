import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@schoolar/ui/jk/button'
import { Input, Label } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import { enrollmentKeys } from '~/entities/enrollment/query-keys'
import type { EnrollmentRequestType } from '~/entities/enrollment/types'
import { useSubmitPublicEnrollment } from '~/features/student-lifecycle/use-student-lifecycle-mutations'
import { useI18n } from '~/i18n'
import { ApiError } from '~/shared/api/api-error'
import { fetchPublicEnrollmentOptions, trackPublicEnrollment } from '~/shared/api/student-lifecycle'

function useSchoolOptions(schoolSlug: string) {
  return useQuery({
    queryKey: enrollmentKeys.publicOptions(schoolSlug),
    queryFn: () => fetchPublicEnrollmentOptions(schoolSlug),
    retry: false,
  })
}

function errorMessageKey(error: Error | null): string {
  const code = error instanceof ApiError ? error.code : null
  if (code === 'PUBLIC_SCHOOL_NOT_FOUND') return 'publicEnrollment.error.notFound'
  if (code === 'PUBLIC_ENROLLMENT_CLOSED') return 'publicEnrollment.error.closed'
  return 'publicEnrollment.error.generic'
}

function SchoolStateError({ error }: { error: Error }) {
  const { t } = useI18n()
  return (
    <main className="flex min-h-[50vh] w-full items-center justify-center bg-surface-background px-4">
      <div className="max-w-md rounded-2xl border border-border bg-background p-8 text-center shadow-sm">
        <span aria-hidden="true" className="iconify ph--warning-circle text-4xl text-destructive" />
        <p className="mt-4 text-sm text-fg-muted">{t(errorMessageKey(error) as never)}</p>
      </div>
    </main>
  )
}

function SchoolStateLoading() {
  const { t } = useI18n()
  return (
    <main className="flex min-h-[50vh] w-full items-center justify-center bg-surface-background px-4">
      <p className="flex items-center gap-2 text-sm text-fg-muted">
        <span aria-hidden="true" className="iconify ph--spinner-gap animate-spin" />
        {t('publicEnrollment.loading')}
      </p>
    </main>
  )
}

export function PublicEnrollmentLanding({ schoolSlug }: { schoolSlug: string }) {
  const { t } = useI18n()
  const options = useSchoolOptions(schoolSlug)
  if (options.isPending) return <SchoolStateLoading />
  if (options.error) return <SchoolStateError error={options.error} />
  return (
    <main className="w-full bg-surface-background">
      <section className="relative overflow-hidden border-b border-border bg-primary px-4 py-14 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-white/70">
            {options.data.school.name}
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold">{t('publicEnrollment.title')}</h1>
          <p className="mt-4 max-w-xl text-white/75">{t('publicEnrollment.description')}</p>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-border bg-background p-6 shadow-sm">
          <p className="text-sm font-semibold text-fg-title">{t('publicEnrollment.chooseType')}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {(['new', 'reenrollment', 'special'] as EnrollmentRequestType[]).map(type => (
              <Link
                key={type}
                to="/$school/enrollment/form"
                params={{ school: schoolSlug }}
                search={{ type }}
                className="rounded-xl border border-border p-4 text-sm font-semibold text-fg-title hover:border-primary"
              >
                {t(`publicEnrollment.type.${type}`)}
              </Link>
            ))}
          </div>
        </div>
        <Link
          to="/$school/enrollment/step-info"
          params={{ school: schoolSlug }}
          className="mt-5 inline-block text-sm font-semibold text-primary"
        >
          {t('publicEnrollment.track')}
        </Link>
      </section>
    </main>
  )
}

export function PublicEnrollmentFormPage({
  schoolSlug,
  requestType,
}: {
  schoolSlug: string
  requestType?: EnrollmentRequestType
}) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const mutation = useSubmitPublicEnrollment()
  const [classId, setClassId] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [matricule, setMatricule] = useState('')
  const [gender, setGender] = useState<'F' | 'M'>('F')
  const [birthDate, setBirthDate] = useState('')
  const [guardianName, setGuardianName] = useState('')
  const [relation, setRelation] = useState('Parent')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const options = useSchoolOptions(schoolSlug)
  const submit = () =>
    mutation.mutate(
      {
        schoolSlug,
        classId,
        requestType: requestType ?? 'new',
        matricule: matricule || null,
        firstName,
        lastName,
        gender,
        birthDate,
        guardianName,
        guardianRelation: relation,
        guardianPhone: phone,
        guardianEmail: email || null,
      },
      {
        onSuccess: result =>
          void navigate({
            to: '/$school/enrollment/success',
            params: { school: schoolSlug },
            search: { ref: result.reference, type: requestType ?? 'new' },
          }),
      },
    )
  if (options.isPending) return <SchoolStateLoading />
  if (options.error) return <SchoolStateError error={options.error} />
  return (
    <main className="w-full bg-surface-background px-4 py-10">
      <form
        className="mx-auto max-w-2xl rounded-2xl border border-border bg-background p-6 shadow-sm"
        onSubmit={event => {
          event.preventDefault()
          submit()
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          {options.data.school.name}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-fg-title">
          {t('publicEnrollment.formTitle')}
        </h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Choice
            label={t('publicEnrollment.class')}
            value={classId}
            set={setClassId}
            items={options.data.classes}
          />
          <Field label={t('lifecycle.firstName')} value={firstName} set={setFirstName} />
          <Field label={t('lifecycle.lastName')} value={lastName} set={setLastName} />
          <Field label={t('lifecycle.matricule')} value={matricule} set={setMatricule} />
          <Choice
            label={t('publicEnrollment.gender')}
            value={gender}
            set={value => setGender(value as 'F' | 'M')}
            items={[
              { id: 'F', name: t('publicEnrollment.female') },
              { id: 'M', name: t('publicEnrollment.male') },
            ]}
          />
          <Field
            label={t('lifecycle.birthDate')}
            type="date"
            value={birthDate}
            set={setBirthDate}
          />
          <Field
            label={t('publicEnrollment.guardian')}
            value={guardianName}
            set={setGuardianName}
          />
          <Field label={t('publicEnrollment.relation')} value={relation} set={setRelation} />
          <Field label={t('lifecycle.phone')} value={phone} set={setPhone} />
          <Field label={t('lifecycle.email')} type="email" value={email} set={setEmail} />
        </div>
        {mutation.error ? (
          <p className="mt-4 text-sm text-destructive">{mutation.error.message}</p>
        ) : null}
        <Button
          className="mt-6 w-full"
          type="submit"
          variant="solid"
          intent="primary"
          isDisabled={
            mutation.isPending ||
            !classId ||
            !firstName ||
            !lastName ||
            !birthDate ||
            !guardianName ||
            !phone ||
            (requestType === 'reenrollment' && !matricule)
          }
        >
          {t('publicEnrollment.submit')}
        </Button>
      </form>
    </main>
  )
}

export function PublicEnrollmentSuccess({
  schoolSlug,
  reference,
}: {
  schoolSlug: string
  reference?: string
}) {
  const { t } = useI18n()
  return (
    <main className="flex w-full items-center justify-center bg-surface-background p-6">
      <div className="max-w-lg rounded-2xl border border-border bg-background p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-fg-title">{t('publicEnrollment.success')}</h1>
        <p className="mt-3 text-sm text-fg-muted">{t('publicEnrollment.reference')}</p>
        <p className="mt-3 font-mono text-lg font-bold text-primary">{reference}</p>
        <Link
          to="/$school/enrollment/step-info"
          params={{ school: schoolSlug }}
          className="mt-6 inline-block text-sm font-semibold text-primary"
        >
          {t('publicEnrollment.track')}
        </Link>
      </div>
    </main>
  )
}

export function PublicEnrollmentTracking() {
  const { t } = useI18n()
  const [reference, setReference] = useState('')
  const [phone, setPhone] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const query = useQuery({
    queryKey: enrollmentKeys.publicTracking(reference, phone),
    queryFn: () => trackPublicEnrollment(reference, phone),
    enabled: submitted && Boolean(reference && phone),
  })
  return (
    <main className="w-full bg-surface-background px-4 py-12">
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-background p-6">
        <h1 className="text-2xl font-semibold text-fg-title">{t('publicEnrollment.track')}</h1>
        <div className="mt-5 space-y-4">
          <Field label={t('publicEnrollment.reference')} value={reference} set={setReference} />
          <Field label={t('lifecycle.phone')} value={phone} set={setPhone} />
          <Button variant="solid" intent="primary" onPress={() => setSubmitted(true)}>
            {t('publicEnrollment.lookup')}
          </Button>
          {query.data ? (
            <div className="rounded-xl bg-surface-background p-4">
              <p className="font-semibold text-fg-title">{query.data.studentName}</p>
              <p className="mt-1 text-sm text-fg-muted">
                {t(`lifecycle.status.${query.data.status}` as never)}
              </p>
            </div>
          ) : null}
          {query.error ? <p className="text-sm text-destructive">{query.error.message}</p> : null}
        </div>
      </div>
    </main>
  )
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
    <div>
      <Label>{label}</Label>
      <Select
        aria-label={label}
        selectedKey={value || 'none'}
        onSelectionChange={key => set(String(key) === 'none' ? '' : String(key))}
      >
        <SelectTrigger className="mt-1 w-full" />
        <SelectContent>
          <SelectItem id="none">{label}</SelectItem>
          {items.map(item => (
            <SelectItem key={item.id} id={item.id}>
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
