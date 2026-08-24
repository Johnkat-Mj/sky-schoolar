import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'

import { subjectCategories as initialCategories, type SubjectCategory } from '~/data/courses'

export const Route = createFileRoute('/_app/$school/settings/courses/subject-categories')({
  component: SubjectCategoriesPage,
})

function SubjectCategoriesPage() {
  const [categories] = useState(initialCategories)

  const totalSubjects = categories.reduce((sum, cat) => sum + cat.subjectCount, 0)

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <header className="border-b border-border px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <span aria-hidden="true" className="iconify ph--squares-four" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-fg-title">
              Catégories de matières
            </h1>
            <p className="text-xs text-fg-muted">
              {categories.length} catégorie{categories.length > 1 ? 's' : ''} ·{' '}
              {totalSubjects} matière{totalSubjects > 1 ? 's' : ''} au total
            </p>
          </div>
          <Button variant="solid" intent="primary" size="sm">
            <span aria-hidden="true" className="iconify ph--plus" />
            <span className="hidden sm:inline">Nouvelle catégorie</span>
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {categories.map(category => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </div>
    </div>
  )
}

function CategoryCard({ category }: { category: SubjectCategory }) {
  return (
    <button
      type="button"
      className="rounded-xl border border-border bg-background p-5 text-left shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5"
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${category.color}`}
        >
          <span aria-hidden="true" className={`iconify ${category.icon}`} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-fg-title">{category.name}</h3>
            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-fg-muted">
              {category.code}
            </span>
          </div>
          <p className="mt-1 min-h-10 text-xs leading-relaxed text-fg-muted">
            {category.description}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-fg-muted">
          {category.subjectCount} matière{category.subjectCount > 1 ? 's' : ''}
        </span>
        <span aria-hidden="true" className="iconify ph--caret-right text-fg-muted" />
      </div>
    </button>
  )
}
