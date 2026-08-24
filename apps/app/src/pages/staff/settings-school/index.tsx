import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import { toSchoolIdentityPayload } from '~/entities/school-settings/mappers'
import type { SchoolIdentitySettings } from '~/entities/school-settings/types'
import { useUpdateSchoolIdentity } from '~/features/settings/update-school-identity/use-update-school-identity'
import { useI18n } from '~/i18n'
import { fetchSchoolIdentity } from '~/shared/api/settings'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { settingsErrorMessage, SettingsQueryState } from '../settings-shared'
import { IdentitySettings, SchoolSettingsPageFrame } from './settings-ui'

export function SettingsSchoolPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId
  const canUpdate = hasSchoolPermission(school, 'settings.update')
  const query = useQuery({
    queryKey: schoolSettingsKeys.identity(schoolId ?? 'none'),
    queryFn: () => fetchSchoolIdentity(schoolId!),
    enabled: Boolean(schoolId),
  })
  const mutation = useUpdateSchoolIdentity(schoolId ?? 'none')
  const [form, setForm] = useState<SchoolIdentitySettings | null>(null)
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (query.data && !dirty) setForm(query.data)
  }, [dirty, query.data])

  const change = <K extends keyof SchoolIdentitySettings>(
    key: K,
    value: SchoolIdentitySettings[K],
  ) => {
    setForm(current => (current ? { ...current, [key]: value } : current))
    setDirty(true)
    setNotice(null)
  }

  return (
    <SettingsQueryState
      isPending={!schoolId || query.isPending || !form}
      error={query.error}
      onRetry={() => void query.refetch()}
    >
      {form ? (
        <SchoolSettingsPageFrame
          active="identity"
          dirty={dirty}
          notice={notice}
          error={settingsErrorMessage(mutation.error, t)}
          isSaving={mutation.isPending}
          canSave={canUpdate}
          onSave={() =>
            mutation.mutate(toSchoolIdentityPayload(form), {
              onSuccess: value => {
                setForm(value)
                setDirty(false)
                setNotice(t('school.settings.savedNotice'))
              },
            })
          }
          onCloseNotice={() => setNotice(null)}
        >
          <IdentitySettings value={form} onChange={change} />
        </SchoolSettingsPageFrame>
      ) : null}
    </SettingsQueryState>
  )
}
