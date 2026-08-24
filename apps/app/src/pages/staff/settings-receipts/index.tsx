import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { toReceiptSettingsPayload } from '~/entities/school-settings/mappers'
import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import type { ReceiptSettings } from '~/entities/school-settings/types'
import { useUpdateReceiptSettings } from '~/features/settings/update-receipt-settings/use-update-receipt-settings'
import { useI18n } from '~/i18n'
import {
  fetchReceiptSettings,
  fetchSchoolBranding,
  fetchSchoolIdentity,
} from '~/shared/api/settings'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { settingsErrorMessage, SettingsQueryState } from '../settings-shared'
import { ReceiptSettingsView, SchoolSettingsPageFrame } from '../settings-school/settings-ui'

export function SettingsReceiptsPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId
  const canUpdate = hasSchoolPermission(school, 'settings.update')
  const receiptQuery = useQuery({
    queryKey: schoolSettingsKeys.receipts(schoolId ?? 'none'),
    queryFn: () => fetchReceiptSettings(schoolId!),
    enabled: Boolean(schoolId),
  })
  const brandingQuery = useQuery({
    queryKey: schoolSettingsKeys.branding(schoolId ?? 'none'),
    queryFn: () => fetchSchoolBranding(schoolId!),
    enabled: Boolean(schoolId),
  })
  const identityQuery = useQuery({
    queryKey: schoolSettingsKeys.identity(schoolId ?? 'none'),
    queryFn: () => fetchSchoolIdentity(schoolId!),
    enabled: Boolean(schoolId),
  })
  const mutation = useUpdateReceiptSettings(schoolId ?? 'none')
  const [form, setForm] = useState<ReceiptSettings | null>(null)
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (receiptQuery.data && !dirty) setForm(receiptQuery.data)
  }, [dirty, receiptQuery.data])

  const change = <K extends keyof ReceiptSettings>(key: K, value: ReceiptSettings[K]) => {
    setForm(current => (current ? { ...current, [key]: value } : current))
    setDirty(true)
    setNotice(null)
  }

  return (
    <SettingsQueryState
      isPending={
        !schoolId ||
        receiptQuery.isPending ||
        brandingQuery.isPending ||
        identityQuery.isPending ||
        !form
      }
      error={receiptQuery.error ?? brandingQuery.error ?? identityQuery.error}
      onRetry={() => {
        void receiptQuery.refetch()
        void brandingQuery.refetch()
        void identityQuery.refetch()
      }}
    >
      {form && brandingQuery.data && identityQuery.data ? (
        <SchoolSettingsPageFrame
          active="receipts"
          dirty={dirty}
          notice={notice}
          error={settingsErrorMessage(mutation.error, t)}
          isSaving={mutation.isPending}
          canSave={canUpdate}
          onSave={() =>
            mutation.mutate(toReceiptSettingsPayload(form), {
              onSuccess: value => {
                setForm(value)
                setDirty(false)
                setNotice(t('school.settings.savedNotice'))
              },
            })
          }
          onCloseNotice={() => setNotice(null)}
        >
          <ReceiptSettingsView
            receipt={form}
            branding={brandingQuery.data}
            identity={identityQuery.data}
            onChange={change}
          />
        </SchoolSettingsPageFrame>
      ) : null}
    </SettingsQueryState>
  )
}
