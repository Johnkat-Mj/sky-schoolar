import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Switch, SwitchIndicator } from '@schoolar/ui/jk/switch'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { enrollmentFeeAssignments } from '~/data/enrollment-settings'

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

export const Route = createFileRoute('/_app/$school/settings/enrollment/enrollment-fees')({
  component: EnrollmentFeesPage,
})

function EnrollmentFeesPage() {
  const [fees, setFees] = useState(enrollmentFeeAssignments)

  const toggleFee = (id: string, key: 'mandatory' | 'waiveable') => {
    setFees(prev => prev.map(f => (f.id === id ? { ...f, [key]: !f[key] } : f)))
  }

  const totalByType = fees.reduce(
    (acc, fee) => {
      acc[fee.appliesTo] = (acc[fee.appliesTo] ?? 0) + fee.amount
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--currency-circle-dollar" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-fg-title">Frais d'inscription</h1>
            <p className="mt-1 text-sm text-fg-muted">
              Gérez les frais associés aux différents types d'inscription.
            </p>
          </div>
        </div>
        <Button variant="solid" intent="primary" size="sm">
          <span aria-hidden="true" className="iconify ph--plus" />
          Nouveau frais
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon="ph--currency-circle-dollar"
          label="Total frais"
          value={String(fees.length)}
          tone="info"
        />
        {Object.entries(totalByType).map(([type, total]) => (
          <StatCard
            key={type}
            icon="ph--money"
            label={appliesToLabels[type] ?? type}
            value={`${total} USD`}
            tone={type === 'new' ? 'success' : type === 'special' ? 'warning' : 'info'}
          />
        ))}
      </div>

      <SettingsSection
        title="Liste des frais"
        description={`${fees.length} frais configuré(s) · ${fees.filter(f => f.mandatory).length} obligatoire(s)`}
        icon="ph--currency-circle-dollar"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-xs">
            <thead>
              <tr>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Nom du frais
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Appliqué à
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Obligatoire
                </th>
                <th className="border-b border-border p-2.5 text-right font-semibold text-fg-title">
                  Montant
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Devise
                </th>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Échéance
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Exonérable
                </th>
              </tr>
            </thead>
            <tbody>
              {fees.map(fee => (
                <tr key={fee.id} className="hover:bg-surface-background/50">
                  <td className="border-b border-border p-2.5">
                    <span className="font-medium text-fg-title">{fee.feeName}</span>
                  </td>
                  <td className="border-b border-border p-2.5 text-center">
                    <StatusBadge tone={appliesToBadge[fee.appliesTo]}>
                      {appliesToLabels[fee.appliesTo]}
                    </StatusBadge>
                  </td>
                  <td className="border-b border-border p-2.5 text-center">
                    <SettingSwitch
                      checked={fee.mandatory}
                      label={`${fee.mandatory ? 'Retirer' : 'Rendre'} obligatoire ${fee.feeName}`}
                      onChange={() => toggleFee(fee.id, 'mandatory')}
                    />
                  </td>
                  <td className="border-b border-border p-2.5 text-right font-mono font-medium text-fg-title">
                    {fee.amount.toFixed(2)}
                  </td>
                  <td className="border-b border-border p-2.5 text-center">
                    <StatusBadge tone="neutral">{fee.currency}</StatusBadge>
                  </td>
                  <td className="border-b border-border p-2.5 text-fg-muted">{fee.deadline}</td>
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
  tone: 'info' | 'success' | 'warning'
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
