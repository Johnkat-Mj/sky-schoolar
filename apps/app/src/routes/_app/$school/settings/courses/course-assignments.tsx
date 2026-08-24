import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import { Table, TableCell, TableColumn, TableColumns, TableRow, TableRows } from '@schoolar/ui/jk/table'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { courseAssignments as initialAssignments } from '~/data/courses'

export const Route = createFileRoute('/_app/$school/settings/courses/course-assignments')({
  component: CourseAssignmentsPage,
})

const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'] as const

function CourseAssignmentsPage() {
  const [assignments] = useState(initialAssignments)
  const [dayFilter, setDayFilter] = useState('all')
  const [teacherFilter, setTeacherFilter] = useState('all')
  const [query, setQuery] = useState('')

  const teachers = useMemo(
    () => [...new Set(assignments.map(a => a.teacherName))].sort(),
    [assignments],
  )

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr-FR')
    return assignments.filter(
      a =>
        (dayFilter === 'all' || a.day === dayFilter) &&
        (teacherFilter === 'all' || a.teacherName === teacherFilter) &&
        (!normalized ||
          [a.courseName, a.subjectName, a.className, a.teacherName, a.room]
            .filter(Boolean)
            .some(value => value.toLocaleLowerCase('fr-FR').includes(normalized))),
    )
  }, [assignments, dayFilter, teacherFilter, query])

  const hoursPerDay = useMemo(() => {
    const map: Record<string, number> = {}
    for (const day of days) map[day] = 0
    for (const a of assignments) {
      const [sh, sm] = a.startTime.split(':').map(Number)
      const [eh, em] = a.endTime.split(':').map(Number)
      const minutes = eh * 60 + em - (sh * 60 + sm)
      map[a.day] = (map[a.day] ?? 0) + minutes / 60
    }
    return map
  }, [assignments])

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <header className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--link" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-fg-title">
              Affectations de cours
            </h1>
            <p className="text-xs text-fg-muted">
              {assignments.length} affectation{assignments.length > 1 ? 's' : ''} ·{' '}
              {Object.values(hoursPerDay).reduce((s, h) => s + h, 0).toFixed(1)}h au total
            </p>
          </div>
          <Button variant="solid" intent="primary" size="sm">
            <span aria-hidden="true" className="iconify ph--plus" />
            <span className="hidden sm:inline">Nouvelle affectation</span>
          </Button>
        </div>
      </header>

      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border px-4 pt-2 lg:px-6">
        <DayTabs dayFilter={dayFilter} onChange={setDayFilter} hoursPerDay={hoursPerDay} />
      </div>

      <div className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 flex-1 sm:max-w-lg">
            <span
              aria-hidden="true"
              className="iconify ph--magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
            />
            <Input
              aria-label="Rechercher une affectation"
              value={query}
              onChange={event => setQuery(event.currentTarget.value)}
              placeholder="Rechercher un cours, enseignant ou salle"
              className="w-full ps-9"
            />
          </div>
          <Select
            aria-label="Filtrer par enseignant"
            selectedKey={teacherFilter}
            onSelectionChange={key => setTeacherFilter(String(key))}
          >
            <SelectTrigger className="min-w-44" />
            <SelectContent>
              <SelectItem id="all">Tous les enseignants</SelectItem>
              {teachers.map(teacher => (
                <SelectItem key={teacher} id={teacher}>
                  {teacher}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <Table aria-label="Affectations de cours">
            <TableColumns>
              <TableColumn id="course" isRowHeader className="min-w-48">
                Cours
              </TableColumn>
              <TableColumn id="class">Classe</TableColumn>
              <TableColumn id="teacher" className="min-w-40">
                Enseignant
              </TableColumn>
              <TableColumn id="day">Jour</TableColumn>
              <TableColumn id="time">Horaire</TableColumn>
              <TableColumn id="room">Salle</TableColumn>
            </TableColumns>
            <TableRows items={filtered}>
              {assignment => (
                <TableRow id={assignment.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-fg-title">{assignment.courseName}</p>
                      <p className="text-[11px] text-fg-muted">{assignment.subjectName}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone="info">{assignment.className}</StatusBadge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-fg-title">{assignment.teacherName}</span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone="neutral">{assignment.day}</StatusBadge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium text-fg-title">
                      {assignment.startTime} — {assignment.endTime}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">
                      {assignment.room}
                    </span>
                  </TableCell>
                </TableRow>
              )}
            </TableRows>
          </Table>
        )}
      </div>
    </div>
  )
}

function DayTabs({
  dayFilter,
  onChange,
  hoursPerDay,
}: {
  dayFilter: string
  onChange: (v: string) => void
  hoursPerDay: Record<string, number>
}) {
  return (
    <>
      <button
        type="button"
        onClick={() => onChange('all')}
        data-state={dayFilter === 'all' ? 'active' : 'inactive'}
        className="flex h-10 min-w-max items-center gap-2 border-b-2 border-transparent px-3 text-xs font-medium text-fg-muted hover:text-fg-title fx-active:border-primary fx-active:text-primary"
      >
        Tous
      </button>
      {days.map(day => (
        <button
          key={day}
          type="button"
          onClick={() => onChange(day)}
          data-state={dayFilter === day ? 'active' : 'inactive'}
          className="flex h-10 min-w-max items-center gap-2 border-b-2 border-transparent px-3 text-xs font-medium text-fg-muted hover:text-fg-title fx-active:border-primary fx-active:text-primary"
        >
          {day}
          {hoursPerDay[day] ? (
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px]">
              {hoursPerDay[day].toFixed(1)}h
            </span>
          ) : null}
        </button>
      ))}
    </>
  )
}

function EmptyState() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-xl text-fg-muted">
        <span aria-hidden="true" className="iconify ph--link" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-fg-title">Aucune affectation trouvée</h3>
      <p className="mt-1 text-xs text-fg-muted">Modifiez votre recherche ou vos filtres.</p>
    </div>
  )
}
