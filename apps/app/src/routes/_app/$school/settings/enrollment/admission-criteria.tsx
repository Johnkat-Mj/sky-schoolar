import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Switch, SwitchIndicator } from '@schoolar/ui/jk/switch'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { admissionCriteriaItems } from '~/data/enrollment-settings'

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

export const Route = createFileRoute('/_app/$school/settings/enrollment/admission-criteria')({
  component: AdmissionCriteriaPage,
})

function AdmissionCriteriaPage() {
  const [criteria, setCriteria] = useState(admissionCriteriaItems)

  const toggle = (id: string, key: 'enabled' | 'required') => {
    setCriteria(prev => prev.map(c => (c.id === id ? { ...c, [key]: !c[key] } : c)))
  }

  const totalEnabled = criteria.filter(c => c.enabled).length
  const totalRequired = criteria.filter(c => c.enabled && c.required).length

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--funnel-simple" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-fg-title">Critères d'admission</h1>
            <p className="mt-1 text-sm text-fg-muted">
              Définissez les documents et conditions requis pour l'inscription.
            </p>
          </div>
        </div>
        <Button variant="solid" intent="primary" size="sm">
          <span aria-hidden="true" className="iconify ph--plus" />
          Nouveau critère
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon="ph--list-checks" label="Total critères" value={String(criteria.length)} />
        <StatCard
          icon="ph--check-circle"
          label="Actifs"
          value={String(totalEnabled)}
          tone="success"
        />
        <StatCard
          icon="ph--warning"
          label="Obligatoires"
          value={String(totalRequired)}
          tone="warning"
        />
      </div>

      <SettingsSection
        title="Liste des critères"
        description={`${totalEnabled} critère(s) actif(s) sur ${criteria.length}`}
        icon="ph--funnel-simple"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-xs">
            <thead>
              <tr>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Nom
                </th>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Description
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Appliqué à
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Obligatoire
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Activé
                </th>
              </tr>
            </thead>
            <tbody>
              {criteria.map(item => (
                <tr key={item.id} className="hover:bg-surface-background/50">
                  <td className="border-b border-border p-2.5">
                    <span className="font-medium text-fg-title">{item.name}</span>
                  </td>
                  <td className="border-b border-border p-2.5 text-fg-muted">{item.description}</td>
                  <td className="border-b border-border p-2.5 text-center">
                    <StatusBadge tone={appliesToBadge[item.appliesTo]}>
                      {appliesToLabels[item.appliesTo]}
                    </StatusBadge>
                  </td>
                  <td className="border-b border-border p-2.5 text-center">
                    <SettingSwitch
                      checked={item.required}
                      label={`${item.required ? 'Retirer' : 'Rendre'} obligatoire ${item.name}`}
                      onChange={() => toggle(item.id, 'required')}
                    />
                  </td>
                  <td className="border-b border-border p-2.5 text-center">
                    <SettingSwitch
                      checked={item.enabled}
                      label={`${item.enabled ? 'Désactiver' : 'Activer'} ${item.name}`}
                      onChange={() => toggle(item.id, 'enabled')}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsSection>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: string
  label: string
  value: string
  tone?: 'success' | 'warning' | 'info'
}) {
  const bg =
    tone === 'success' ? 'bg-success/10' : tone === 'warning' ? 'bg-warning/10' : 'bg-info/10'
  const fg = tone === 'success' ? 'text-success' : tone === 'warning' ? 'text-warning' : 'text-info'
  return (
    <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${bg} ${fg}`}>
          <span aria-hidden="true" className={`iconify ${icon}`} />
        </span>
        <div>
          <p className="text-[11px] text-fg-muted">{label}</p>
          <p className="text-lg font-semibold text-fg-title">{value}</p>
        </div>
      </div>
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
