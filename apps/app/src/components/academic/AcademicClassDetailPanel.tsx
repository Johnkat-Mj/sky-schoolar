import type { ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import {
  ActionFooter,
  DetailPanel,
  DetailPanelBody,
  DetailPanelHeader,
} from '@schoolar/ui/layouts/detail-panel'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { getAcademicLevel, type AcademicClass } from '~/data/academic'

export function AcademicClassDetailPanel({
  academicClass,
  onToggleStatus,
}: {
  academicClass: AcademicClass | null
  onToggleStatus: () => void
}) {
  if (!academicClass) return null
  const level = getAcademicLevel(academicClass.levelId)
  const fillRate = Math.round((academicClass.enrolled / academicClass.capacity) * 100)

  return (
    <DetailPanel ariaLabel={`Détail de la classe ${academicClass.name}`}>
      <DetailPanelHeader
        eyebrow={academicClass.room}
        title={academicClass.name}
        description={`${academicClass.levelName}${academicClass.optionName ? ` · ${academicClass.optionName}` : ''}`}
        status={
          <StatusBadge tone={academicClass.status === 'active' ? 'success' : 'neutral'} dot>
            {academicClass.status === 'active' ? 'Active' : 'Inactive'}
          </StatusBadge>
        }
        actions={
          <Button
            variant="ghost"
            intent="gray"
            size="sm"
            iconOnly
            aria-label="Plus d’actions"
          >
            <span aria-hidden="true" className="iconify ph--dots-three-vertical" />
          </Button>
        }
      />

      <DetailPanelBody className="space-y-5">
        <section className="rounded-xl border border-border bg-surface-background p-4">
          <div className="flex items-start justify-between gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-xl text-primary">
              <span aria-hidden="true" className="iconify ph--chalkboard-teacher" />
            </span>
            <StatusBadge tone={fillRate >= 95 ? 'danger' : fillRate >= 85 ? 'warning' : 'success'}>
              {fillRate}% occupée
            </StatusBadge>
          </div>
          <div className="mt-4 flex items-end gap-2">
            <strong className="text-3xl font-semibold text-fg-title">
              {academicClass.enrolled}
            </strong>
            <span className="pb-1 text-sm text-fg-muted">/ {academicClass.capacity} élèves</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${fillRate >= 95 ? 'bg-destructive' : fillRate >= 85 ? 'bg-warning' : 'bg-success'}`}
              style={{ width: `${Math.min(100, fillRate)}%` }}
            />
          </div>
          {fillRate >= 95 ? (
            <p className="mt-2 text-xs text-destructive">
              Capacité presque atteinte. Vérifiez les nouvelles affectations.
            </p>
          ) : null}
        </section>

        <DetailSection title="Organisation" icon="ph--tree-structure">
          <DetailRow
            label="Section"
            value={
              academicClass.sectionId === 'maternelle'
                ? 'Maternelle'
                : academicClass.sectionId === 'primaire'
                  ? 'Primaire'
                  : 'Secondaire'
            }
          />
          <DetailRow label="Niveau" value={academicClass.levelName} />
          {academicClass.optionName ? (
            <DetailRow label="Option" value={academicClass.optionName} />
          ) : null}
          <DetailRow label="Local" value={academicClass.room} />
          <DetailRow label="Titulaire" value={academicClass.headTeacher} />
        </DetailSection>

        <DetailSection title="Progression" icon="ph--arrow-bend-down-right">
          {level?.nextLevelName ? (
            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-info/10 text-info">
                <span aria-hidden="true" className="iconify ph--trend-up" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-fg-muted">Niveau suivant proposé</span>
                <span className="block truncate text-sm font-semibold text-fg-title">
                  {level.nextLevelName}
                </span>
              </span>
            </div>
          ) : (
            <div className="rounded-lg bg-warning/10 p-3 text-xs text-warning">
              Niveau terminal : aucune progression automatique définie.
            </div>
          )}
        </DetailSection>

        <DetailSection title="Données liées" icon="ph--database">
          <LinkedItem
            icon="ph--users"
            label="Élèves actifs"
            value={String(academicClass.enrolled)}
          />
          <LinkedItem icon="ph--currency-dollar" label="Frais affectés" value="6" />
          <LinkedItem icon="ph--calendar-check" label="Cours planifiés" value="14" />
        </DetailSection>

        <DetailSection title="Historique" icon="ph--clock-counter-clockwise">
          <div className="space-y-3">
            <TimelineItem
              title="Effectif mis à jour"
              detail={`${academicClass.enrolled} élèves inscrits pour l’année active`}
              date="Aujourd’hui"
              tone="success"
            />
            <TimelineItem
              title="Titulaire affecté"
              detail={`${academicClass.headTeacher} · Direction des études`}
              date="28 août 2025"
              tone="info"
            />
            <TimelineItem
              title="Classe créée"
              detail={`Local ${academicClass.room} · capacité ${academicClass.capacity}`}
              date="12 mai 2025"
              tone="info"
            />
          </div>
        </DetailSection>
      </DetailPanelBody>

      <ActionFooter className="justify-between">
        <Button
          variant="ghost"
          intent={academicClass.status === 'active' ? 'gray' : 'gray'}
          size="sm"
          onPress={onToggleStatus}
        >
          {academicClass.status === 'active' ? 'Désactiver' : 'Réactiver'}
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" intent="gray" size="sm">
            Liste des élèves
          </Button>
          <Button variant="solid" intent="primary" size="sm">
            Modifier
          </Button>
        </div>
      </ActionFooter>
    </DetailPanel>
  )
}

function DetailSection({
  title,
  icon,
  children,
}: {
  title: string
  icon: string
  children: ReactNode
}) {
  return (
    <section>
      <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-fg-muted">
        <span aria-hidden="true" className={`iconify ${icon}`} />
        {title}
      </h3>
      {children}
    </section>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-2 text-sm last:border-0">
      <span className="text-fg-muted">{label}</span>
      <span className="text-right font-medium text-fg-title">{value}</span>
    </div>
  )
}

function LinkedItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 border-b border-border py-2.5 text-left last:border-0"
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-fg-muted">
        <span aria-hidden="true" className={`iconify ${icon}`} />
      </span>
      <span className="flex-1 text-sm text-fg-title">{label}</span>
      <strong className="text-sm text-fg-title">{value}</strong>
      <span aria-hidden="true" className="iconify ph--caret-right text-fg-muted" />
    </button>
  )
}

function TimelineItem({
  title,
  detail,
  date,
  tone,
}: {
  title: string
  detail: string
  date: string
  tone: 'success' | 'info'
}) {
  return (
    <div className="flex gap-3">
      <span
        className={`mt-1.5 size-2 shrink-0 rounded-full ring-4 ${tone === 'success' ? 'bg-success ring-success/10' : 'bg-info ring-info/10'}`}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-fg-title">{title}</span>
        <span className="block text-[11px] text-fg-muted">{detail}</span>
      </span>
      <span className="whitespace-nowrap text-[10px] text-fg-muted">{date}</span>
    </div>
  )
}
