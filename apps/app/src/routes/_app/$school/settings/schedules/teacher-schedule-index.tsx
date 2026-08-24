import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input, Label } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { teacherScheduleEntries, type TeacherScheduleEntry } from '~/data/schedules'

const dayLabels: Record<string, string> = {
  monday: 'Lun',
  tuesday: 'Mar',
  wednesday: 'Mer',
  thursday: 'Jeu',
  friday: 'Ven',
  saturday: 'Sam',
}

const dayKeys: Array<keyof TeacherScheduleEntry> = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

export const Route = createFileRoute(
  '/_app/$school/settings/schedules/teacher-schedule-index',
)({
  component: TeacherScheduleIndexPage,
})

function TeacherScheduleIndexPage() {
  const [search, setSearch] = useState('')
  const [filterTeacher, setFilterTeacher] = useState('all')

  const allTeachers = [...new Set(teacherScheduleEntries.map(e => e.teacherName))]

  const filtered = teacherScheduleEntries.filter(entry => {
    const matchesSearch =
      !search ||
      entry.teacherName.toLowerCase().includes(search.toLowerCase()) ||
      entry.subject.toLowerCase().includes(search.toLowerCase()) ||
      entry.classes.some(c => c.toLowerCase().includes(search.toLowerCase()))
    const matchesTeacher = filterTeacher === 'all' || entry.teacherName === filterTeacher
    return matchesSearch && matchesTeacher
  })

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--user-circle" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-fg-title">Emplois du temps enseignants</h1>
            <p className="mt-1 text-sm text-fg-muted">
              Consultez et modifiez les emplois du temps des enseignants.
            </p>
          </div>
        </div>
        <StatusBadge tone="info">{teacherScheduleEntries.length} enseignant(s)</StatusBadge>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted">
            <span aria-hidden="true" className="iconify ph--magnifying-glass" />
          </span>
          <Input
            value={search}
            onInput={e => setSearch(e.currentTarget.value)}
            placeholder="Rechercher un enseignant, une matière, une classe…"
            className="h-10 pl-9"
          />
        </div>
        <div className="max-w-[200px]">
          <Label className="sr-only">Filtrer par enseignant</Label>
          <Select
            aria-label="Filtrer par enseignant"
            selectedKey={filterTeacher}
            onSelectionChange={key => setFilterTeacher(String(key))}
          >
            <SelectTrigger className="h-10 w-full" />
            <SelectContent>
              <SelectItem id="all">Tous les enseignants</SelectItem>
              {allTeachers.map(name => (
                <SelectItem key={name} id={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <SettingsSection
        title="Emplois du temps"
        description={`${filtered.length} résultat(s) affiché(s)`}
        icon="ph--list-checks"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-xs">
            <thead>
              <tr>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Enseignant
                </th>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Matière
                </th>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Classes
                </th>
                <th className="border-b border-border p-2.5 text-center font-semibold text-fg-title">
                  H/semaine
                </th>
                <th className="border-b border-border p-2.5 text-left font-semibold text-fg-title">
                  Emploi du temps
                </th>
                <th className="border-b border-border p-2.5" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(entry => (
                <tr key={entry.id} className="hover:bg-surface-background/50">
                  <td className="border-b border-border p-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {entry.teacherName
                          .split(' ')
                          .map(n => n[0])
                          .join('')}
                      </span>
                      <span className="font-medium text-fg-title">{entry.teacherName}</span>
                    </div>
                  </td>
                  <td className="border-b border-border p-2.5 text-fg-muted">{entry.subject}</td>
                  <td className="border-b border-border p-2.5">
                    <div className="flex flex-wrap gap-1">
                      {entry.classes.map(cls => (
                        <StatusBadge key={cls} tone="neutral">
                          {cls}
                        </StatusBadge>
                      ))}
                    </div>
                  </td>
                  <td className="border-b border-border p-2.5 text-center">
                    <StatusBadge tone="info">{entry.totalHours}h</StatusBadge>
                  </td>
                  <td className="border-b border-border p-2.5">
                    <div className="flex gap-1">
                      {dayKeys.map(dk => {
                        const count = (entry[dk] as string[]).length
                        return (
                          <span
                            key={dk}
                            title={`${dayLabels[dk]}: ${count} cours`}
                            className={`flex size-7 items-center justify-center rounded text-[10px] font-medium ${count > 0 ? 'bg-primary/10 text-primary' : 'bg-muted text-fg-muted'}`}
                          >
                            {dayLabels[dk]}
                          </span>
                        )
                      })}
                    </div>
                  </td>
                  <td className="border-b border-border p-2.5 text-right">
                    <Button variant="outline" intent="gray" size="sm">
                      <span aria-hidden="true" className="iconify ph--pencil-simple" />
                      Modifier
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-fg-muted">
                    Aucun résultat trouvé.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </SettingsSection>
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
