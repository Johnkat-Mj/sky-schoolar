import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Switch, SwitchIndicator } from '@schoolar/ui/jk/switch'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { admissionCriteriaItems, enrollmentFeeAssignments } from '~/data/enrollment-settings'

type EnrollmentTab = 'criteria' | 'fees'

const appliesToLabels: Record<string, string> = {
  all: 'Tous',
  new: 'Nouveaux',
  reenrollment: 'Réinscription',
  special: 'Spécial',
}

const appliesToBadge: Record<string, 'info' | 'success' | 'warning' | 'neutral'> = {
  all: 'info',
  new: 'success',
  reenrollment: 'info',
  special: 'warning',
}

export const Route = createFileRoute('/_app/$school/settings/enrollment/')({
  component: EnrollmentSettingsPage,
})

function EnrollmentSettingsPage() {
  const [tab, setTab] = useState<EnrollmentTab>('criteria')
  const [criteria, setCriteria] = useState(admissionCriteriaItems)
  const [fees, setFees] = useState(enrollmentFeeAssignments)

  const toggleCriteria = (id: string, key: 'enabled' | 'required') => {
    setCriteria(prev => prev.map(c => (c.id === id ? { ...c, [key]: !c[key] } : c)))
  }

  const toggleFee = (id: string, key: 'mandatory' | 'waiveable') => {
    setFees(prev => prev.map(f => (f.id === id ? { ...f, [key]: !f[key] } : f)))
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-fg-title">Paramètres d'inscription</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Gérez les critères d'admission et les frais d'inscription.
        </p>
      </header>

      <div className="flex gap-1 border-b border-border">
        {(
          [
            { id: 'criteria' as const, label: "Critères d'admission", icon: 'ph--funnel-simple' },
            {
              id: 'fees' as const,
              label: "Frais d'inscription",
              icon: 'ph--currency-circle-dollar',
            },
          ] as const
        ).map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${tab === t.id ? 'border-primary text-primary' : 'border-transparent text-fg-muted hover:text-fg-title'}`}
          >
            <span aria-hidden="true" className={`iconify ${t.icon}`} />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'criteria' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <StatusBadge tone="info">
              {criteria.filter(c => c.enabled).length} critère(s) actif(s)
            </StatusBadge>
            <Button variant="solid" intent="primary" size="sm">
              <span aria-hidden="true" className="iconify ph--plus" />
              Nouveau critère
            </Button>
          </div>
          <SettingsSection
            title="Critères d'admission"
            description="Documents et conditions requis pour l'inscription."
            icon="ph--funnel-simple"
          >
            <div className="space-y-2">
              {criteria.map(item => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-background p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-fg-title">{item.name}</p>
                      <StatusBadge tone={appliesToBadge[item.appliesTo]}>
                        {appliesToLabels[item.appliesTo]}
                      </StatusBadge>
                    </div>
                    <p className="mt-0.5 text-xs text-fg-muted">{item.description}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs text-fg-muted">
                      <input
                        type="checkbox"
                        checked={item.required}
                        onChange={() => toggleCriteria(item.id, 'required')}
                        className="size-3.5 rounded border-border accent-primary"
                      />
                      Obligatoire
                    </label>
                    <SettingSwitch
                      checked={item.enabled}
                      label={`${item.enabled ? 'Désactiver' : 'Activer'} ${item.name}`}
                      onChange={() => toggleCriteria(item.id, 'enabled')}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SettingsSection>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <StatusBadge tone="info">
              {fees.filter(f => f.mandatory).length} frais obligatoire(s)
            </StatusBadge>
            <Button variant="solid" intent="primary" size="sm">
              <span aria-hidden="true" className="iconify ph--plus" />
              Nouveau frais
            </Button>
          </div>
          <SettingsSection
            title="Frais d'inscription"
            description="Montants et conditions associés à chaque type de frais."
            icon="ph--currency-circle-dollar"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                      Frais
                    </th>
                    <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                      Appliqué à
                    </th>
                    <th className="border-b border-border p-2.5 text-right font-semibold text-fg-title">
                      Montant
                    </th>
                    <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                      Échéance
                    </th>
                    <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                      Obligatoire
                    </th>
                    <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                      Exonérable
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fees.map(fee => (
                    <tr key={fee.id} className="hover:bg-surface-background/50">
                      <td className="border-b border-border p-2.5 font-medium text-fg-title">
                        {fee.feeName}
                      </td>
                      <td className="border-b border-border p-2.5 text-center">
                        <StatusBadge tone={appliesToBadge[fee.appliesTo]}>
                          {appliesToLabels[fee.appliesTo]}
                        </StatusBadge>
                      </td>
                      <td className="border-b border-border p-2.5 text-right font-mono text-fg-title">
                        {fee.amount} {fee.currency}
                      </td>
                      <td className="border-b border-border p-2.5 text-fg-muted">{fee.deadline}</td>
                      <td className="border-b border-border p-2.5 text-center">
                        <SettingSwitch
                          checked={fee.mandatory}
                          label={`${fee.mandatory ? 'Retirer' : 'Rendre'} obligatoire ${fee.feeName}`}
                          onChange={() => toggleFee(fee.id, 'mandatory')}
                        />
                      </td>
                      <td className="border-b border-border p-2.5 text-center">
                        <SettingSwitch
                          checked={fee.waiveable}
                          label={`${fee.waiveable ? 'Retirer' : 'Autoriser'} exonération ${fee.feeName}`}
                          onChange={() => toggleFee(fee.id, 'waiveable')}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SettingsSection>
        </div>
      )}
    </div>
  )
}

function SettingsSection({
  title,
  description,
  icon,
  children,
}: {
  title: string
  description: string
  icon: string
  children: ReactNode
}) {
  return (
    <section className="rounded-ui border border-border bg-background">
      <header className="flex items-start gap-3 border-b border-border p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-background text-fg-muted">
          <span aria-hidden="true" className={`iconify ${icon}`} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-fg-title">{title}</h2>
          <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
        </div>
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}

function SettingSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label: string
}) {
  return (
    <Switch
      composeAll
      size="sm"
      isSelected={checked}
      aria-label={label}
      onChange={onChange}
      className="inline-flex shrink-0 items-center"
    >
      <SwitchIndicator size="sm" />
      <span className="sr-only">{label}</span>
    </Switch>
  )
}
