import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { scheduleConfigs } from '~/data/schedules'

export const Route = createFileRoute('/_app/$school/settings/schedules/')({
  component: SchedulesPage,
})

function SchedulesPage() {
  const [configs, setConfigs] = useState(scheduleConfigs)
  const [selectedId, setSelectedId] = useState<string | null>(configs.find(c => c.status === 'active')?.id ?? null)

  const toggleStatus = (id: string) => {
    setConfigs(current =>
      current.map(cfg =>
        cfg.id === id
          ? { ...cfg, status: cfg.status === 'active' ? 'draft' : 'active' }
          : cfg,
      ),
    )
  }

  const subPages = [
    { label: 'Créneaux horaires', icon: 'ph--clock', description: 'Définir les plages horaires de la journée.', href: '/settings/schedules/time-slots-index' },
    { label: 'Emploi du temps primaire', icon: 'ph--calendar-blank', description: 'Organiser les matières par classe et par jour.', href: '/settings/schedules/primary-schedule-index' },
    { label: 'Emplois du temps enseignants', icon: 'ph--chalkboard-teacher', description: 'Suivre la charge de chaque enseignant.', href: '/settings/schedules/teacher-schedule-index' },
  ]

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <span aria-hidden="true" className="iconify ph--clock" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-fg-title">Horaires</h2>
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
            description="Gérez les plages horaires et les créneaux de la journée scolaire."
            icon="ph--clock"
          >
            <div className="space-y-2">
              {configs.map(cfg => (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => setSelectedId(cfg.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${selectedId === cfg.id ? 'border-primary/40 bg-primary/5' : 'border-border bg-surface-background hover:border-primary/20'}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-fg-title">{cfg.name}</h3>
                        <StatusBadge tone={cfg.status === 'active' ? 'success' : 'warning'}>
                          {cfg.status === 'active' ? 'Active' : 'Brouillon'}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 text-xs text-fg-muted">{cfg.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" intent="gray" size="sm" className="gap-1">
                        <span aria-hidden="true" className="iconify ph--pencil-simple" />
                        Modifier
                      </Button>
                      <Button
                        variant="ghost"
                        intent={cfg.status === 'active' ? 'gray' : 'gray'}
                        size="sm"
                        className="gap-1"
                        onPress={() => toggleStatus(cfg.id)}
                      >
                        {cfg.status === 'active' ? 'Désactiver' : 'Activer'}
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-[10px] text-fg-muted">Période</p>
                      <p className="mt-0.5 font-medium text-fg-title">{cfg.periodStart} — {cfg.periodEnd}</p>
                    </div>
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-[10px] text-fg-muted">Durée créneau</p>
                      <p className="mt-0.5 font-medium text-fg-title">{cfg.slotDuration} min</p>
                    </div>
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-[10px] text-fg-muted">Pauses / jour</p>
                      <p className="mt-0.5 font-medium text-fg-title">{cfg.breaksPerDay}</p>
                    </div>
                    <div className="rounded-lg bg-background p-2">
                      <p className="text-[10px] text-fg-muted">Classes / Enseignants</p>
                      <p className="mt-0.5 font-medium text-fg-title">{cfg.classCount} / {cfg.teacherCount}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </SettingsSection>

          <div className="grid gap-4 sm:grid-cols-3">
            {subPages.map(page => (
              <a
                key={page.href}
                href={page.href}
                className="group flex items-start gap-3 rounded-xl border border-border bg-background p-4 shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-background text-fg-muted transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                  <span aria-hidden="true" className={`iconify ${page.icon}`} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-fg-title group-hover:text-primary">{page.label}</p>
                  <p className="mt-0.5 text-[11px] text-fg-muted">{page.description}</p>
                </div>
                <span aria-hidden="true" className="iconify ph--arrow-right mt-0.5 shrink-0 text-fg-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </a>
            ))}
          </div>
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
