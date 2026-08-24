import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input, Label } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'

export const Route = createFileRoute('/_app/$school/settings/schedules/config-form')({
  component: ScheduleConfigFormPage,
})

const SLOT_DURATIONS = ['30', '35', '40', '45', '50', '55']
const DAYS = [
  { id: 'lundi', label: 'Lundi' },
  { id: 'mardi', label: 'Mardi' },
  { id: 'mercredi', label: 'Mercredi' },
  { id: 'jeudi', label: 'Jeudi' },
  { id: 'vendredi', label: 'Vendredi' },
  { id: 'samedi', label: 'Samedi' },
]

function ScheduleConfigFormPage() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [periodStart, setPeriodStart] = useState('')
  const [periodEnd, setPeriodEnd] = useState('')
  const [slotDuration, setSlotDuration] = useState('50')
  const [breaksPerDay, setBreaksPerDay] = useState(2)
  const [schoolDays, setSchoolDays] = useState<string[]>(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'])

  const toggleDay = (dayId: string) => {
    setSchoolDays(current =>
      current.includes(dayId) ? current.filter(d => d !== dayId) : [...current, dayId],
    )
  }

  const [notice, setNotice] = useState<string | null>(null)

  const save = () => {
    setNotice('Configuration d\'horaire enregistrée avec succès.')
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <span aria-hidden="true" className="iconify ph--plus-circle" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-fg-title">
                Nouvelle configuration d'horaire
              </h2>
              <p className="truncate text-xs text-fg-muted">
                Définissez les paramètres temporels de votre horaire scolaire.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" intent="gray" size="sm">
              Annuler
            </Button>
            <Button variant="solid" intent="primary" size="sm" className="gap-2" onPress={save}>
              <span aria-hidden="true" className="iconify ph--floppy-disk" />
              Enregistrer
            </Button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        <div className="mx-auto w-full max-w-3xl space-y-4">
          {notice ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-success/20 bg-success/10 px-3 py-2 text-xs text-success">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="iconify ph--check-circle" />
                {notice}
              </span>
              <button type="button" onClick={() => setNotice(null)} aria-label="Fermer">
                <span aria-hidden="true" className="iconify ph--x" />
              </button>
            </div>
          ) : null}

          <SettingsSection
            title="Informations générales"
            description="Identité et période couverte par cette configuration."
            icon="ph--info"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nom de la configuration">
                <Input
                  value={name}
                  onChange={event => setName(event.currentTarget.value)}
                  placeholder="ex. Horaire standard 2026-2027"
                  className="w-full"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Description">
                  <Input
                    value={description}
                    onChange={event => setDescription(event.currentTarget.value)}
                    placeholder="Description courte de la configuration"
                    className="w-full"
                  />
                </Field>
              </div>
              <Field label="Début de période">
                <Input
                  type="date"
                  value={periodStart}
                  onChange={event => setPeriodStart(event.currentTarget.value)}
                  className="w-full"
                />
              </Field>
              <Field label="Fin de période">
                <Input
                  type="date"
                  value={periodEnd}
                  onChange={event => setPeriodEnd(event.currentTarget.value)}
                  className="w-full"
                />
              </Field>
            </div>
          </SettingsSection>

          <SettingsSection
            title="Paramètres"
            description="Durée des créneaux et nombre de pauses quotidiennes."
            icon="ph--sliders-horizontal"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Durée du créneau">
                <Select
                  aria-label="Durée du créneau"
                  selectedKey={slotDuration}
                  onSelectionChange={key => setSlotDuration(String(key))}
                >
                  <SelectTrigger className="w-full" />
                  <SelectContent>
                    {SLOT_DURATIONS.map(d => (
                      <SelectItem key={d} id={d}>{d} minutes</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Pauses par jour">
                <Input
                  type="number"
                  min={0}
                  max={5}
                  value={String(breaksPerDay)}
                  onChange={event => setBreaksPerDay(Number(event.currentTarget.value))}
                  className="w-full"
                />
              </Field>
            </div>
          </SettingsSection>

          <SettingsSection
            title="Jours d'enseignement"
            description="Sélectionnez les jours de la semaine pendant lesquels l'école fonctionne."
            icon="ph--calendar-check"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DAYS.map(day => {
                const checked = schoolDays.includes(day.id)
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => toggleDay(day.id)}
                    data-state={checked ? 'active' : 'inactive'}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${checked ? 'border-primary/40 bg-primary/5 text-primary' : 'border-border bg-surface-background text-fg-muted hover:border-primary/20'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`iconify ${checked ? 'ph--check-circle-fill' : 'ph--circle'}`}
                    />
                    {day.label}
                  </button>
                )
              })}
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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 text-xs">{label}</Label>
      {children}
    </div>
  )
}
