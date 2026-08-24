import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { defaultTimeSlots, type TimeSlot } from '~/data/schedules'

const typeLabels: Record<TimeSlot['type'], string> = {
  lesson: 'Cours',
  break: 'Pause',
  lunch: 'Déjeuner',
}

const typeBadgeTone: Record<TimeSlot['type'], 'info' | 'neutral' | 'warning'> = {
  lesson: 'info',
  break: 'neutral',
  lunch: 'warning',
}

export const Route = createFileRoute(
  '/_app/$school/settings/schedules/time-slots-index',
)({
  component: TimeSlotsIndexPage,
})

function TimeSlotsIndexPage() {
  const [slots] = useState(defaultTimeSlots)

  const totalLessonMinutes = slots
    .filter(s => s.type === 'lesson')
    .reduce((sum, s) => sum + s.duration, 0)
  const totalLessonHours = (totalLessonMinutes / 60).toFixed(1)

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--clock" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-fg-title">Créneaux horaires</h1>
            <p className="mt-1 text-sm text-fg-muted">
              Définissez les créneaux horaires de la journée scolaire.
            </p>
          </div>
        </div>
        <Button variant="solid" intent="primary" size="sm">
          <span aria-hidden="true" className="iconify ph--plus" />
          Ajouter un créneau
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon="ph--book-open-text"
          label="Heures de cours / jour"
          value={`${totalLessonHours}h`}
          tone="info"
        />
        <StatCard
          icon="ph--coffee"
          label="Pauses"
          value={String(slots.filter(s => s.type === 'break').length)}
          tone="neutral"
        />
        <StatCard
          icon="ph--fork-knife"
          label="Pause déjeuner"
          value={`${slots.find(s => s.type === 'lunch')?.duration ?? 0} min`}
          tone="warning"
        />
      </div>

      <SettingsSection
        title="Créneaux par défaut"
        description={`${slots.length} créneaux configurés · Journée scolaire complète`}
        icon="ph--list-numbers"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Libellé
                </th>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Début
                </th>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Fin
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Durée
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  Type
                </th>
              </tr>
            </thead>
            <tbody>
              {slots.map(slot => (
                <tr key={slot.id} className="hover:bg-surface-background/50">
                  <td className="border-b border-border p-2.5">
                    <span className="font-medium text-fg-title">{slot.label}</span>
                  </td>
                  <td className="border-b border-border p-2.5 font-mono text-fg-muted">
                    {slot.startTime}
                  </td>
                  <td className="border-b border-border p-2.5 font-mono text-fg-muted">
                    {slot.endTime}
                  </td>
                  <td className="border-b border-border p-2.5 text-center text-fg-muted">
                    {slot.duration} min
                  </td>
                  <td className="border-b border-border p-2.5 text-center">
                    <StatusBadge tone={typeBadgeTone[slot.type]}>
                      {typeLabels[slot.type]}
                    </StatusBadge>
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
  tone: 'info' | 'neutral' | 'warning'
}) {
  const bg = tone === 'info' ? 'bg-info/10' : tone === 'warning' ? 'bg-warning/10' : 'bg-surface-background'
  const fg = tone === 'info' ? 'text-info' : tone === 'warning' ? 'text-warning' : 'text-fg-muted'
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
