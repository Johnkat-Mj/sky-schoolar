import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Label } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'

import {
  teacherScheduleEntries,
  defaultTimeSlots,
  type TeacherScheduleEntry,
} from '~/data/schedules'

const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'] as const
const dayKeys: Array<keyof TeacherScheduleEntry> = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

export const Route = createFileRoute(
  '/_app/$school/settings/schedules/teacher-schedule-form',
)({
  component: TeacherScheduleFormPage,
})

function TeacherScheduleFormPage() {
  const [selectedId, setSelectedId] = useState(teacherScheduleEntries[0].id)
  const [entries, setEntries] = useState(teacherScheduleEntries)
  const [saved, setSaved] = useState(false)

  const current = entries.find(e => e.id === selectedId) ?? entries[0]
  const lessonSlots = defaultTimeSlots.filter(s => s.type === 'lesson')

  const updateCell = (day: keyof TeacherScheduleEntry, index: number, value: string) => {
    if (day === 'id' || day === 'teacherName' || day === 'subject' || day === 'classes' || day === 'totalHours') return
    setEntries(prev =>
      prev.map(entry => {
        if (entry.id !== selectedId) return entry
        const arr = [...(entry[day] as string[])]
        arr[index] = value
        return { ...entry, [day]: arr }
      }),
    )
    setSaved(false)
  }

  const save = () => setSaved(true)

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--pencil-simple" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-fg-title">
              Modifier l'emploi du temps enseignant
            </h1>
            <p className="mt-1 text-sm text-fg-muted">
              Configurez l'emploi du temps hebdomadaire d'un enseignant.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {saved ? (
            <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
              Enregistré
            </span>
          ) : null}
        </div>
      </header>

      <SettingsSection
        title="Sélection de l'enseignant"
        description="Choisissez l'enseignant dont vous souhaitez modifier l'emploi du temps."
        icon="ph--user-circle"
      >
        <div className="max-w-sm">
          <Label className="mb-1.5 text-xs">Enseignant</Label>
          <Select
            aria-label="Sélectionner un enseignant"
            selectedKey={selectedId}
            onSelectionChange={key => {
              setSelectedId(String(key))
              setSaved(false)
            }}
          >
            <SelectTrigger className="w-full" />
            <SelectContent>
              {entries.map(entry => (
                <SelectItem key={entry.id} id={entry.id}>
                  {entry.teacherName} — {entry.subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Emploi du temps"
        description={`${current.teacherName} — ${current.subject} · ${current.totalHours}h/semaine`}
        icon="ph--calendar-blank"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-xs">
            <thead>
              <tr>
                <th className="w-24 border-b border-border p-2 text-left text-fg-muted">Créneau</th>
                {days.map(day => (
                  <th
                    key={day}
                    className="border-b border-border p-2 text-center font-semibold text-fg-title"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lessonSlots.map((slot, rowIdx) => (
                <tr key={slot.id}>
                  <td className="border-b border-border p-2 text-fg-muted">
                    <div className="font-medium text-fg-title">{slot.label}</div>
                    <div className="mt-0.5 text-[10px]">
                      {slot.startTime} – {slot.endTime}
                    </div>
                  </td>
                  {dayKeys.map(dayKey => {
                    const subjects = current[dayKey] as string[]
                    const value = subjects[rowIdx] ?? ''
                    return (
                      <td key={dayKey} className="border-b border-border p-1.5">
                        <input
                          type="text"
                          value={value}
                          onChange={e => updateCell(dayKey, rowIdx, e.target.value)}
                          className="w-full rounded-lg border border-border bg-surface-background px-2.5 py-2 text-center text-fg-title transition-colors hover:border-primary/30 focus:border-primary focus:outline-none"
                        />
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsSection>

      <div className="flex items-center justify-end gap-2">
        <Button
          variant="ghost"
          intent="gray"
          onPress={() => {
            setEntries(teacherScheduleEntries)
            setSelectedId(teacherScheduleEntries[0].id)
            setSaved(false)
          }}
        >
          Annuler
        </Button>
        <Button variant="solid" intent="primary" onPress={save}>
          <span aria-hidden="true" className="iconify ph--floppy-disk" />
          Enregistrer
        </Button>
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
