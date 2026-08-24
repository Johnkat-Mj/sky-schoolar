import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { Avatar } from '@schoolar/ui/jk/avatar'
import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'

import { toUpdateUserProfilePayload } from '~/entities/session/mappers'
import { schoolKeys } from '~/entities/school/query-keys'
import { sessionKeys } from '~/entities/session/query-keys'
import type { EditableUserProfile, ProfileLocale } from '~/entities/session/types'
import { useSetDefaultSchool } from '~/features/session/set-default-school/use-set-default-school'
import { useUpdateProfile } from '~/features/session/update-profile/use-update-profile'
import { useI18n } from '~/i18n'
import { fetchMe, fetchSchools } from '~/shared/api/session'
import { Field, ProfileMutationNotice, ProfileQueryState, ProfileSection } from './profile-ui'

const profileLocales: ProfileLocale[] = ['fr', 'sw', 'en', 'ln']

export function ProfileInfoPage() {
  const { setLocale, t } = useI18n()
  const query = useQuery({ queryKey: sessionKeys.me(), queryFn: fetchMe, staleTime: 30_000 })
  const mutation = useUpdateProfile()
  const [form, setForm] = useState<EditableUserProfile | null>(null)
  const [dirty, setDirty] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (!query.data || dirty) return
    setForm({
      fullName: query.data.name,
      avatarUrl: query.data.avatarUrl ?? '',
      locale: query.data.locale,
    })
  }, [dirty, query.data])

  const change = <K extends keyof EditableUserProfile>(key: K, value: EditableUserProfile[K]) => {
    setForm(current => (current ? { ...current, [key]: value } : current))
    setDirty(true)
    setSuccess(null)
    mutation.reset()
  }

  const nameInvalid = Boolean(form && form.fullName.trim().length < 2)
  const avatarInvalid = Boolean(form?.avatarUrl && !isHttpUrl(form.avatarUrl))

  return (
    <ProfileQueryState
      isPending={query.isPending}
      error={query.error}
      onRetry={() => void query.refetch()}
    >
      {form && query.data ? (
        <ProfileSection
          title={t('profile.info.title')}
          description={t('profile.info.description')}
          icon="ph--user-circle"
        >
          <ProfileMutationNotice error={mutation.error} success={success} />
          <div className="mb-5 flex items-center gap-3 rounded-ui bg-surface-background p-3">
            {form.avatarUrl && !avatarInvalid ? (
              <Avatar src={form.avatarUrl} alt="" size="lg" />
            ) : (
              <Avatar text={getInitials(form.fullName)} size="lg" variant="soft" intent="primary" />
            )}
            <div>
              <p className="text-xs font-semibold text-fg-title">{form.fullName}</p>
              <p className="text-[11px] text-fg-muted">{query.data.email}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t('profile.info.fullName')}
              description={nameInvalid ? t('profile.real.nameInvalid') : undefined}
            >
              <Input
                aria-label={t('profile.info.fullName')}
                value={form.fullName}
                aria-invalid={nameInvalid}
                onChange={event => change('fullName', event.currentTarget.value)}
              />
            </Field>
            <Field label={t('profile.info.email')} description={t('profile.real.emailReadOnly')}>
              <Input
                aria-label={t('profile.info.email')}
                type="email"
                value={query.data.email}
                readOnly
              />
            </Field>
            <Field
              label={t('profile.real.avatarUrl')}
              description={
                avatarInvalid ? t('profile.real.avatarInvalid') : t('profile.real.avatarHelp')
              }
            >
              <Input
                aria-label={t('profile.real.avatarUrl')}
                type="url"
                value={form.avatarUrl}
                aria-invalid={avatarInvalid}
                onChange={event => change('avatarUrl', event.currentTarget.value)}
              />
            </Field>
            <Field label={t('app.language')}>
              <Select
                aria-label={t('app.language')}
                selectedKey={form.locale}
                onSelectionChange={key => {
                  const locale = String(key)
                  if (isProfileLocale(locale)) change('locale', locale)
                }}
              >
                <SelectTrigger />
                <SelectContent>
                  {profileLocales.map(locale => (
                    <SelectItem key={locale} id={locale}>
                      {t(`profile.real.locale.${locale}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div className="mt-5 flex justify-end">
            <Button
              variant="solid"
              intent="primary"
              size="sm"
              isPending={mutation.isPending}
              isDisabled={!dirty || nameInvalid || avatarInvalid || mutation.isPending}
              onPress={() =>
                mutation.mutate(toUpdateUserProfilePayload(form), {
                  onSuccess: user => {
                    setForm({
                      fullName: user.name,
                      avatarUrl: user.avatarUrl ?? '',
                      locale: user.locale,
                    })
                    setDirty(false)
                    setLocale(user.locale)
                    setSuccess(t('profile.real.saved'))
                  },
                })
              }
            >
              <span aria-hidden="true" className="iconify ph--floppy-disk" />
              {t('common.save')}
            </Button>
          </div>
        </ProfileSection>
      ) : null}
      {query.data ? <DefaultSchoolSection defaultSchoolId={query.data.defaultSchoolId} /> : null}
    </ProfileQueryState>
  )
}

function DefaultSchoolSection({ defaultSchoolId }: { defaultSchoolId: string | null }) {
  const { t } = useI18n()
  const schoolsQuery = useQuery({ queryKey: schoolKeys.all, queryFn: fetchSchools })
  const mutation = useSetDefaultSchool()
  const [selected, setSelected] = useState(defaultSchoolId ?? '')
  const [success, setSuccess] = useState<string | null>(null)
  const schools = schoolsQuery.data ?? []

  if (schools.length < 2) return null

  return (
    <ProfileSection
      title={t('profile.defaultSchool.title')}
      description={t('profile.defaultSchool.description')}
      icon="ph--buildings"
    >
      <ProfileMutationNotice error={mutation.error} success={success} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <Field label={t('profile.defaultSchool.field')}>
            <Select
              aria-label={t('profile.defaultSchool.field')}
              selectedKey={selected || null}
              onSelectionChange={key => {
                setSelected(String(key))
                setSuccess(null)
                mutation.reset()
              }}
            >
              <SelectTrigger />
              <SelectContent>
                {schools.map(school => (
                  <SelectItem key={school.id} id={school.id}>
                    {school.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <Button
          variant="solid"
          intent="primary"
          size="sm"
          isPending={mutation.isPending}
          isDisabled={!selected || selected === defaultSchoolId || mutation.isPending}
          onPress={() =>
            mutation.mutate(selected, {
              onSuccess: () => setSuccess(t('profile.defaultSchool.saved')),
            })
          }
        >
          {t('common.save')}
        </Button>
      </div>
    </ProfileSection>
  )
}

function isProfileLocale(value: string): value is ProfileLocale {
  return profileLocales.includes(value as ProfileLocale)
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')
}
