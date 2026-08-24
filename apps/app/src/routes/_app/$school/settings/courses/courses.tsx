import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import { Table, TableCell, TableColumn, TableColumns, TableRow, TableRows } from '@schoolar/ui/jk/table'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import { courses as initialCourses, type CourseStatus } from '~/data/courses'

export const Route = createFileRoute('/_app/$school/settings/courses/courses')({
  component: CoursesPage,
})

const statusConfig: Record<CourseStatus, { label: string; tone: StatusBadgeTone }> = {
  active: { label: 'Actif', tone: 'success' },
  inactive: { label: 'Inactif', tone: 'neutral' },
  draft: { label: 'Brouillon', tone: 'warning' },
}

function CoursesPage() {
  const [courses] = useState(initialCourses)
  const [query, setQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr-FR')
    return courses.filter(
      course =>
        (levelFilter === 'all' || course.level === levelFilter) &&
        (!normalized ||
          [course.name, course.code, course.subject, course.teacher]
            .filter(Boolean)
            .some(value => value.toLocaleLowerCase('fr-FR').includes(normalized))),
    )
  }, [courses, query, levelFilter])

  const totalHours = filtered.reduce((sum, c) => sum + c.hoursPerWeek, 0)

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <header className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--book-open" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-fg-title">Cours</h1>
            <p className="text-xs text-fg-muted">
              {courses.length} cours · {totalHours}h/semaine au total
            </p>
          </div>
          <Button variant="solid" intent="primary" size="sm">
            <span aria-hidden="true" className="iconify ph--plus" />
            <span className="hidden sm:inline">Nouveau cours</span>
          </Button>
        </div>
      </header>

      <div className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 flex-1 sm:max-w-lg">
            <span
              aria-hidden="true"
              className="iconify ph--magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
            />
            <Input
              aria-label="Rechercher un cours"
              value={query}
              onChange={event => setQuery(event.currentTarget.value)}
              placeholder="Rechercher un cours, une matière ou un enseignant"
              className="w-full ps-9"
            />
          </div>
          <Select
            aria-label="Filtrer par niveau"
            selectedKey={levelFilter}
            onSelectionChange={key => setLevelFilter(String(key))}
          >
            <SelectTrigger className="min-w-36" />
            <SelectContent>
              <SelectItem id="all">Tous les niveaux</SelectItem>
              <SelectItem id="Primaire">Primaire</SelectItem>
              <SelectItem id="Secondaire">Secondaire</SelectItem>
              <SelectItem id="Humanités">Humanités</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <Table aria-label="Liste des cours">
            <TableColumns>
              <TableColumn id="name" isRowHeader className="min-w-56">
                Cours
              </TableColumn>
              <TableColumn id="subject">Matière</TableColumn>
              <TableColumn id="level">Niveau</TableColumn>
              <TableColumn id="hours">Heures / sem.</TableColumn>
              <TableColumn id="teacher" className="min-w-40">
                Enseignant
              </TableColumn>
              <TableColumn id="classes">Classes</TableColumn>
              <TableColumn id="status">Statut</TableColumn>
              <TableColumn id="actions" className="w-20">
                Actions
              </TableColumn>
            </TableColumns>
            <TableRows items={filtered}>
              {course => {
                const status = statusConfig[course.status]
                return (
                  <TableRow id={course.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-fg-title">{course.name}</p>
                        <p className="text-[11px] font-mono text-fg-muted">{course.code}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-fg-title">{course.subject}</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge tone="info">{course.level}</StatusBadge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium text-fg-title">
                        {course.hoursPerWeek}h
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-fg-title">{course.teacher}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-fg-title">
                        {course.classCount} classe{course.classCount > 1 ? 's' : ''}
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge tone={status.tone} dot>
                        {status.label}
                      </StatusBadge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          intent="gray"
                          size="sm"
                          iconOnly
                          aria-label={`Voir ${course.name}`}
                        >
                          <span aria-hidden="true" className="iconify ph--eye" />
                        </Button>
                        <Button
                          variant="ghost"
                          intent="gray"
                          size="sm"
                          iconOnly
                          aria-label={`Modifier ${course.name}`}
                        >
                          <span aria-hidden="true" className="iconify ph--pencil-simple" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              }}
            </TableRows>
          </Table>
        )}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-xl text-fg-muted">
        <span aria-hidden="true" className="iconify ph--book-open" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-fg-title">Aucun cours trouvé</h3>
      <p className="mt-1 text-xs text-fg-muted">Modifiez votre recherche ou vos filtres.</p>
    </div>
  )
}
