import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { toSchoolBrandingPayload } from '~/entities/school-settings/mappers'
import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import type { SchoolBrandingSettings } from '~/entities/school-settings/types'
import { useUpdateSchoolBranding } from '~/features/settings/update-school-branding/use-update-school-branding'
import { useI18n } from '~/i18n'
import { useTheme } from '~/lib/theme-context'
import { fetchSchoolBranding } from '~/shared/api/settings'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { settingsErrorMessage, SettingsQueryState } from '../settings-shared'
import { BrandingSettings, SchoolSettingsPageFrame } from '../settings-school/settings-ui'

export function SettingsBrandingPage() {
  const { t } = useI18n()
  const { setRadius } = useTheme()
  const school = useActiveSchool()
  const schoolId = school.schoolId
  const canUpdate = hasSchoolPermission(school, 'settings.update')
  const query = useQuery({
    queryKey: schoolSettingsKeys.branding(schoolId ?? 'none'),
    queryFn: () => fetchSchoolBranding(schoolId!),
    enabled: Boolean(schoolId),
  })
  const mutation = useUpdateSchoolBranding(schoolId ?? 'none')
  const [form, setForm] = useState<SchoolBrandingSettings | null>(null)
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (query.data && !dirty) {
      setForm(query.data)
      setRadius(query.data.radius)
    }
  }, [dirty, query.data, setRadius])

  const change = <K extends keyof SchoolBrandingSettings>(
    key: K,
    value: SchoolBrandingSettings[K],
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
          active="branding"
          dirty={dirty}
          notice={notice}
          error={settingsErrorMessage(mutation.error, t)}
          isSaving={mutation.isPending}
          canSave={canUpdate}
          onSave={() =>
            mutation.mutate(toSchoolBrandingPayload(form), {
              onSuccess: value => {
                setForm(value)
                setDirty(false)
                setRadius(value.radius)
                setNotice(t('school.settings.savedNotice'))
              },
            })
          }
          onCloseNotice={() => setNotice(null)}
        >
          <BrandingSettings value={form} onChange={change} />
        </SchoolSettingsPageFrame>
      ) : null}
    </SettingsQueryState>
  )
}
