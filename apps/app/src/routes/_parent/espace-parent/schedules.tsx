import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@schoolar/ui/jk/select'

import { parentChildren, parentSchedule, type ScheduleCourse } from '~/data/parent-portal'

export const Route = createFileRoute('/_parent/espace-parent/schedules')({
  component: ParentSchedulesPage,
})

const weekdays: ScheduleCourse['day'][] = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi']

function ParentSchedulesPage() {
  const [childId, setChildId] = useState(parentChildren[0]?.id ?? '')
  const child = parentChildren.find(item => item.id === childId) ?? parentChildren[0]
  const courses = parentSchedule.filter(course => course.childId === childId)
  if (!child) return null
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-fg-muted">Organisation scolaire</p>
          <h1 className="mt-1 text-xl font-semibold text-fg-title">Horaires de la semaine</h1>
          <p className="mt-1 text-xs text-fg-muted">Semaine du 13 au 17 juillet 2026</p>
        </div>
        <div className="flex gap-2">
          <Select
            aria-label="Choisir l’enfant pour les horaires"
            selectedKey={childId}
            onSelectionChange={key => setChildId(String(key))}
          >
            <SelectTrigger className="min-w-48" />
            <SelectContent>
              {parentChildren.map(item => (
                <SelectItem key={item.id} id={item.id}>
                  {item.name} · {item.className}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            intent="gray"
            size="sm"
            iconOnly
            aria-label="Télécharger les horaires"
          >
            <span aria-hidden="true" className="iconify ph--download-simple" />
          </Button>
        </div>
      </div>
      <section className="rounded-2xl border border-border bg-background p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
            {child.initials}
          </span>
          <div className="flex-1">
            <h2 className="text-sm font-semibold text-fg-title">{child.name}</h2>
            <p className="text-xs text-fg-muted">
              {child.className} · Titulaire : {child.teacherName}
            </p>
          </div>
          <div className="rounded-lg bg-surface-background px-3 py-2 text-right">
            <p className="text-[10px] text-fg-muted">Cours cette semaine</p>
            <p className="text-sm font-semibold text-fg-title">{courses.length}</p>
          </div>
        </div>
      </section>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {weekdays.map(day => {
          const dayCourses = courses.filter(course => course.day === day)
          return (
            <section
              key={day}
              className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm"
            >
              <header className="border-b border-border bg-surface-background px-4 py-3">
                <h2 className="text-sm font-semibold text-fg-title">{day}</h2>
                <p className="text-[10px] text-fg-muted">{dayCourses.length} cours</p>
              </header>
              <div className="space-y-2 p-3">
                {dayCourses.length ? (
                  dayCourses.map(course => <CourseCard key={course.id} course={course} />)
                ) : (
                  <div className="flex min-h-28 flex-col items-center justify-center text-center">
                    <span aria-hidden="true" className="iconify ph--coffee text-xl text-fg-muted" />
                    <p className="mt-2 text-[11px] text-fg-muted">Aucun cours prévu</p>
                  </div>
                )}
              </div>
            </section>
          )
        })}
      </div>
      <section className="rounded-2xl border border-info/20 bg-info/10 p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-info/15 text-info">
            <span aria-hidden="true" className="iconify ph--info" />
          </span>
          <div>
            <h2 className="text-xs font-semibold text-fg-title">Une modification d’horaire ?</h2>
            <p className="mt-1 text-[11px] leading-5 text-fg-muted">
              L’école vous notifiera automatiquement en cas de changement exceptionnel ou de
              suspension des cours.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

function CourseCard({ course }: { course: ScheduleCourse }) {
  const tone =
    course.color === 'success'
      ? 'border-success/30 bg-success/5 text-success'
      : course.color === 'warning'
        ? 'border-warning/30 bg-warning/5 text-warning'
        : course.color === 'info'
          ? 'border-info/30 bg-info/5 text-info'
          : 'border-primary/30 bg-primary/5 text-primary'
  return (
    <article className={`rounded-xl border-l-4 p-3 ${tone}`}>
      <p className="text-[10px] font-semibold">
        {course.start} — {course.end}
      </p>
      <h3 className="mt-1 text-xs font-semibold text-fg-title">{course.subject}</h3>
      <p className="mt-1 text-[10px] text-fg-muted">{course.teacher}</p>
      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-fg-muted">
        <span aria-hidden="true" className="iconify ph--map-pin" />
        {course.room}
      </p>
    </article>
  )
}
