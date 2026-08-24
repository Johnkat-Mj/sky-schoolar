import { useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Label } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'

import { primaryScheduleEntries } from '~/data/schedules'

export const Route = createFileRoute('/_app/$school/settings/schedules/primary-schedule-index')({
  component: PrimaryScheduleIndexPage,
})

const sections = [...new Set(primaryScheduleEntries.map(e => e.sectionName))]

function PrimaryScheduleIndexPage() {
  const [sectionFilter, setSectionFilter] = useState<string>('all')

  const filtered = sectionFilter === 'all'
    ? primaryScheduleEntries
    : primaryScheduleEntries.filter(e => e.sectionName === sectionFilter)

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'] as const
  const dayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <span aria-hidden="true" className="iconify ph--calendar-blank" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-fg-title">
                Emplois du temps primaire
              </h2>
              <p className="truncate text-xs text-fg-muted">
                {filtered.length} classe{filtered.length > 1 ? 's' : ''} affichée{filtered.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <Button variant="solid" intent="primary" size="sm" className="gap-2">
            <span aria-hidden="true" className="iconify ph--pencil-simple" />
            Modifier l'emploi du temps
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <div className="flex items-end gap-3">
            <div className="max-w-xs flex-1">
              <Label className="mb-1.5 text-xs">Filtrer par section</Label>
              <Select
                aria-label="Filtrer par section"
                selectedKey={sectionFilter}
                onSelectionChange={key => setSectionFilter(String(key))}
              >
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem id="all">Toutes les sections</SelectItem>
                  {sections.map(s => (
                    <SelectItem key={s} id={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <SettingsSection
            title="Emplois du temps"
            description="Vue hebdomadaire des matières enseignées par classe."
            icon="ph--calendar-blank"
          >
            <div className="space-y-3">
              {filtered.map(entry => (
                <div key={entry.id} className="rounded-xl border border-border bg-surface-background p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-fg-title">{entry.className}</h3>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-fg-muted">
                      {entry.sectionName}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="text-fg-muted">
                          {days.map(day => (
                            <th key={day} className="whitespace-nowrap px-2 py-1.5 font-medium">{day}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(...dayKeys.map(k => entry[k].length)) }).map((_, rowIdx) => (
                          <tr key={rowIdx}>
                            {dayKeys.map(k => (
                              <td key={k} className="whitespace-nowrap px-2 py-1">
                                {entry[k][rowIdx] ? (
                                  <span className="inline-block rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                                    {entry[k][rowIdx]}
                                  </span>
                                ) : (
                                  <span className="text-fg-muted">—</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-xs text-fg-muted">
                  Aucun emploi du temps trouvé pour cette section.
                </p>
              ) : null}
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
