import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'
import { Table, TableCell, TableColumn, TableColumns, TableRow, TableRows } from '@schoolar/ui/jk/table'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import {
  subjects as initialSubjects,
  subjectCategories,
  type CourseStatus,
} from '~/data/courses'

export const Route = createFileRoute('/_app/$school/settings/courses/subjects')({
  component: SubjectsPage,
})

const statusConfig: Record<CourseStatus, { label: string; tone: StatusBadgeTone }> = {
  active: { label: 'Active', tone: 'success' },
  inactive: { label: 'Inactive', tone: 'neutral' },
  draft: { label: 'Brouillon', tone: 'warning' },
}

function SubjectsPage() {
  const [subjects] = useState(initialSubjects)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr-FR')
    return subjects.filter(
      subject =>
        (categoryFilter === 'all' || subject.categoryId === categoryFilter) &&
        (!normalized ||
          [subject.name, subject.code, subject.categoryName, subject.description]
            .filter(Boolean)
            .some(value => value.toLocaleLowerCase('fr-FR').includes(normalized))),
    )
  }, [subjects, query, categoryFilter])

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <header className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--books" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-fg-title">Matières</h1>
            <p className="text-xs text-fg-muted">
              {subjects.length} matière{subjects.length > 1 ? 's' : ''} ·{' '}
              {subjectCategories.length} catégories
            </p>
          </div>
          <Button variant="solid" intent="primary" size="sm">
            <span aria-hidden="true" className="iconify ph--plus" />
            <span className="hidden sm:inline">Nouvelle matière</span>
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
              aria-label="Rechercher une matière"
              value={query}
              onChange={event => setQuery(event.currentTarget.value)}
              placeholder="Rechercher une matière ou un code"
              className="w-full ps-9"
            />
          </div>
          <Select
            aria-label="Filtrer par catégorie"
            selectedKey={categoryFilter}
            onSelectionChange={key => setCategoryFilter(String(key))}
          >
            <SelectTrigger className="min-w-44" />
            <SelectContent>
              <SelectItem id="all">Toutes les catégories</SelectItem>
              {subjectCategories.map(category => (
                <SelectItem key={category.id} id={category.id}>
                  {category.name}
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
          <Table aria-label="Liste des matières">
            <TableColumns>
              <TableColumn id="name" isRowHeader className="min-w-48">
                Matière
              </TableColumn>
              <TableColumn id="code">Code</TableColumn>
              <TableColumn id="category">Catégorie</TableColumn>
              <TableColumn id="courses">Cours</TableColumn>
              <TableColumn id="description" className="min-w-56">
                Description
              </TableColumn>
              <TableColumn id="status">Statut</TableColumn>
              <TableColumn id="actions" className="w-20">
                Actions
              </TableColumn>
            </TableColumns>
            <TableRows items={filtered}>
              {subject => {
                const status = statusConfig[subject.status]
                return (
                  <TableRow id={subject.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${subject.color}`}
                        >
                          <span aria-hidden="true" className="iconify ph--book-text" />
                        </span>
                        <span className="font-medium text-fg-title">{subject.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">
                        {subject.code}
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge tone="info">{subject.categoryName}</StatusBadge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-fg-title">
                        {subject.courseCount} cours
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="line-clamp-1 text-xs text-fg-muted">
                        {subject.description}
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
                          aria-label={`Voir ${subject.name}`}
                        >
                          <span aria-hidden="true" className="iconify ph--eye" />
                        </Button>
                        <Button
                          variant="ghost"
                          intent="gray"
                          size="sm"
                          iconOnly
                          aria-label={`Modifier ${subject.name}`}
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
        <span aria-hidden="true" className="iconify ph--books" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-fg-title">Aucune matière trouvée</h3>
      <p className="mt-1 text-xs text-fg-muted">Modifiez votre recherche ou vos filtres.</p>
    </div>
  )
}
