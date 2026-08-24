import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { currencyKeys } from '~/entities/currency/query-keys'
import type { SchoolCurrencySetting } from '~/entities/currency/types'
import { useUpdateCurrency } from '~/features/settings/manage-currencies/use-manage-currencies'
import { useI18n } from '~/i18n'
import { fetchCurrencies } from '~/shared/api/settings'
import { hasSchoolPermission, useActiveSchool } from '~/shared/config/active-school'
import { settingsErrorMessage, SettingsQueryState } from '../settings-shared'
import { CurrencySettings, SchoolSettingsPageFrame } from '../settings-school/settings-ui'

export function SettingsCurrenciesPage() {
  const { t } = useI18n()
  const school = useActiveSchool()
  const schoolId = school.schoolId
  const canUpdate = hasSchoolPermission(school, 'settings.update')
  const query = useQuery({
    queryKey: currencyKeys.list(schoolId ?? 'none'),
    queryFn: () => fetchCurrencies(schoolId!),
    enabled: Boolean(schoolId),
  })
  const mutation = useUpdateCurrency(schoolId ?? 'none')
  const [form, setForm] = useState<SchoolCurrencySetting[]>([])
  const [original, setOriginal] = useState<SchoolCurrencySetting[]>([])
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (query.data && !dirty) {
      setForm(query.data)
      setOriginal(query.data)
    }
  }, [dirty, query.data])

  const save = async () => {
    const changed = form.filter(currency => {
      const before = original.find(item => item.id === currency.id)
      return (
        before &&
        (before.name !== currency.name ||
          before.symbol !== currency.symbol ||
          before.enabled !== currency.enabled ||
          before.rateToBase !== currency.rateToBase ||
          before.decimals !== currency.decimals)
      )
    })
    try {
      const values = await Promise.all(
        changed.map(currency =>
          mutation.mutateAsync({
            currencyId: currency.id,
            input: {
              name: currency.name,
              symbol: currency.symbol,
              enabled: currency.enabled,
              rateToBase: currency.rateToBase,
              decimals: currency.decimals,
            },
          }),
        ),
      )
      const updated = form.map(
        currency => values.find(value => value.id === currency.id) ?? currency,
      )
      setForm(updated)
      setOriginal(updated)
      setDirty(false)
      setNotice(t('school.settings.savedNotice'))
    } catch {
      // The mutation exposes the normalized API error in the page frame.
    }
  }

  return (
    <SettingsQueryState
      isPending={!schoolId || query.isPending}
      error={query.error}
      onRetry={() => void query.refetch()}
    >
      <SchoolSettingsPageFrame
        active="currencies"
        dirty={dirty}
        notice={notice}
        error={settingsErrorMessage(mutation.error, t)}
        isSaving={mutation.isPending}
        canSave={canUpdate}
        onSave={() => void save()}
        onCloseNotice={() => setNotice(null)}
      >
        <CurrencySettings
          currencies={form}
          onChange={setForm}
          onDirty={() => {
            setDirty(true)
            setNotice(null)
          }}
        />
      </SchoolSettingsPageFrame>
    </SettingsQueryState>
  )
}
