import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { scheduleConfigs, type ScheduleConfig } from '~/data/schedules'

export const Route = createFileRoute('/_app/$school/settings/schedules/config-index')({
  component: ScheduleConfigIndexPage,
})

function ScheduleConfigIndexPage() {
  const [configs, setConfigs] = useState<ScheduleConfig[]>(scheduleConfigs)

  const deleteConfig = (id: string) => {
    setConfigs(current => current.filter(cfg => cfg.id !== id))
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <span aria-hidden="true" className="iconify ph--gear-six" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-fg-title">Configurations</h2>
              <p className="truncate text-xs text-fg-muted">
                {configs.length} configuration{configs.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <Button variant="solid" intent="primary" size="sm" className="gap-2">
            <span aria-hidden="true" className="iconify ph--plus" />
            Nouvelle configuration
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <SettingsSection
            title="Configurations d'horaires"
            description="Définissez les plages horaires, pauses et créneaux de votre établissement."
            icon="ph--gear-six"
          >
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-background text-fg-muted">
                    <th className="px-3 py-2.5 font-medium">Nom</th>
                    <th className="px-3 py-2.5 font-medium">Période</th>
                    <th className="px-3 py-2.5 font-medium">Créneau</th>
                    <th className="px-3 py-2.5 font-medium">Pauses / jour</th>
                    <th className="px-3 py-2.5 font-medium">Classes</th>
                    <th className="px-3 py-2.5 font-medium">Enseignants</th>
                    <th className="px-3 py-2.5 font-medium">Statut</th>
                    <th className="px-3 py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {configs.map(cfg => (
                    <tr key={cfg.id} className="hover:bg-surface-background/50">
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-fg-title">{cfg.name}</p>
                        <p className="mt-0.5 text-[11px] text-fg-muted">{cfg.description}</p>
                      </td>
                      <td className="px-3 py-2.5 text-fg-muted">{cfg.periodStart} — {cfg.periodEnd}</td>
                      <td className="px-3 py-2.5 font-mono text-fg-muted">{cfg.slotDuration} min</td>
                      <td className="px-3 py-2.5 text-center font-medium text-fg-title">{cfg.breaksPerDay}</td>
                      <td className="px-3 py-2.5 text-center font-medium text-fg-title">{cfg.classCount}</td>
                      <td className="px-3 py-2.5 text-center font-medium text-fg-title">{cfg.teacherCount}</td>
                      <td className="px-3 py-2.5">
                        <StatusBadge tone={cfg.status === 'active' ? 'success' : 'warning'}>
                          {cfg.status === 'active' ? 'Active' : 'Brouillon'}
                        </StatusBadge>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" intent="gray" size="sm" className="gap-1">
                            <span aria-hidden="true" className="iconify ph--pencil-simple" />
                          </Button>
                          <Button
                            variant="ghost"
                            intent="gray"
                            size="sm"
                            className="gap-1"
                            onPress={() => deleteConfig(cfg.id)}
                          >
                            <span aria-hidden="true" className="iconify ph--trash" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {configs.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-3 py-8 text-center text-fg-muted">
                        Aucune configuration disponible.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </SettingsSection>
        </div>
      </div>
    </section>
  )
}

function SettingsSection({ title, description, icon, children }: { title: string; description: string; icon: string; children: ReactNode }) {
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
