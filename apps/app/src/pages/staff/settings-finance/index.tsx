import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { toFinanceSettingsPayload } from '~/entities/school-settings/mappers'
import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import type { FinanceSettings, FinancialAccountSetting } from '~/entities/school-settings/types'
import { useUpdateFinanceSettings } from '~/features/settings/update-finance-settings/use-update-finance-settings'
import { useI18n } from '~/i18n'
import {
  fetchFinanceSettings,
  fetchFinancialAccounts,
  updateFinancialAccount,
} from '~/shared/api/settings'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { settingsErrorMessage, SettingsQueryState } from '../settings-shared'
import { FinanceSettingsView, SchoolSettingsPageFrame } from '../settings-school/settings-ui'

export function SettingsFinancePage() {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const school = useActiveSchool()
  const schoolId = school.schoolId
  const canUpdate = hasSchoolPermission(school, 'settings.update')
  const financeQuery = useQuery({
    queryKey: schoolSettingsKeys.finance(schoolId ?? 'none'),
    queryFn: () => fetchFinanceSettings(schoolId!),
    enabled: Boolean(schoolId),
  })
  const accountsQuery = useQuery({
    queryKey: schoolSettingsKeys.accounts(schoolId ?? 'none'),
    queryFn: () => fetchFinancialAccounts(schoolId!),
    enabled: Boolean(schoolId),
  })
  const mutation = useUpdateFinanceSettings(schoolId ?? 'none')
  const accountMutation = useMutation({
    mutationFn: ({
      accountId,
      enabled,
      isDefault,
    }: {
      accountId: string
      enabled?: boolean
      isDefault?: boolean
    }) => updateFinancialAccount(schoolId!, accountId, { enabled, isDefault }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: schoolSettingsKeys.accounts(schoolId!) }),
  })
  const [form, setForm] = useState<FinanceSettings | null>(null)
  const [accounts, setAccounts] = useState<FinancialAccountSetting[]>([])
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (financeQuery.data && !dirty) setForm(financeQuery.data)
  }, [dirty, financeQuery.data])
  useEffect(() => {
    if (accountsQuery.data) setAccounts(accountsQuery.data)
  }, [accountsQuery.data])

  const change = <K extends keyof FinanceSettings>(key: K, value: FinanceSettings[K]) => {
    setForm(current => (current ? { ...current, [key]: value } : current))
    setDirty(true)
    setNotice(null)
  }

  const changeAccounts = (next: FinancialAccountSetting[]) => {
    if (!canUpdate) return
    const changed = next.flatMap(account => {
      const previous = accounts.find(item => item.id === account.id)
      if (!previous) return []
      const payload: { accountId: string; enabled?: boolean; isDefault?: boolean } = {
        accountId: account.id,
      }
      if (previous.enabled !== account.enabled) payload.enabled = account.enabled
      if (!previous.isDefault && account.isDefault) payload.isDefault = true
      return payload.enabled === undefined && payload.isDefault === undefined ? [] : [payload]
    })
    setAccounts(next)
    for (const payload of changed) accountMutation.mutate(payload)
  }

  return (
    <SettingsQueryState
      isPending={!schoolId || financeQuery.isPending || accountsQuery.isPending || !form}
      error={financeQuery.error ?? accountsQuery.error}
      onRetry={() => {
        void financeQuery.refetch()
        void accountsQuery.refetch()
      }}
    >
      {form ? (
        <SchoolSettingsPageFrame
          active="finance"
          dirty={dirty}
          notice={notice}
          error={settingsErrorMessage(mutation.error ?? accountMutation.error, t)}
          isSaving={mutation.isPending || accountMutation.isPending}
          canSave={canUpdate}
          onSave={() =>
            mutation.mutate(toFinanceSettingsPayload(form), {
              onSuccess: value => {
                setForm(value)
                setDirty(false)
                setNotice(t('school.settings.savedNotice'))
              },
            })
          }
          onCloseNotice={() => setNotice(null)}
        >
          <FinanceSettingsView
            finance={form}
            accounts={accounts}
            canManageAccounts={canUpdate}
            onChange={change}
            onAccountsChange={changeAccounts}
            onDirty={() => setDirty(true)}
          />
        </SchoolSettingsPageFrame>
      ) : null}
    </SettingsQueryState>
  )
}
