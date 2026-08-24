import type { ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import {
  ActionFooter,
  DetailPanel,
  DetailPanelBody,
  DetailPanelHeader,
} from '@schoolar/ui/layouts/detail-panel'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import type { SchoolYear, SchoolYearStatus } from '~/data/academic'

const statusConfig: Record<
  SchoolYearStatus,
  { label: string; tone: StatusBadgeTone; icon: string }
> = {
  active: { label: 'Année active', tone: 'success', icon: 'ph--check-circle' },
  planned: { label: 'En préparation', tone: 'info', icon: 'ph--calendar-plus' },
  closed: { label: 'Clôturée', tone: 'neutral', icon: 'ph--lock-key' },
}

export function SchoolYearDetailPanel({
  year,
  onActivate,
  onClose,
}: {
  year: SchoolYear | null
  onActivate: () => void
  onClose: () => void
}) {
  if (!year) return null
  const status = statusConfig[year.status]
  return (
    <DetailPanel ariaLabel={`Détail de l’année ${year.name}`}>
      <DetailPanelHeader
        eyebrow="Année scolaire"
        title={year.name}
        description={`${year.startDate} — ${year.endDate}`}
        status={
          <StatusBadge tone={status.tone} dot>
            {status.label}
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
        <section
          className={`rounded-xl border p-4 ${year.status === 'active' ? 'border-success/20 bg-success/5' : year.status === 'planned' ? 'border-info/20 bg-info/5' : 'border-border bg-surface-background'}`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex size-10 items-center justify-center rounded-xl ${year.status === 'active' ? 'bg-success/10 text-success' : year.status === 'planned' ? 'bg-info/10 text-info' : 'bg-muted text-fg-muted'}`}
            >
              <span aria-hidden="true" className={`iconify ${status.icon} text-lg`} />
            </span>
            <div>
              <p className="text-sm font-semibold text-fg-title">{status.label}</p>
              <p className="mt-0.5 text-xs text-fg-muted">{year.note}</p>
            </div>
          </div>
        </section>
        <DetailSection title="Période académique" icon="ph--calendar-dots">
          <DetailRow label="Début des cours" value={year.startDate} />
          <DetailRow label="Fin des cours" value={year.endDate} />
          <DetailRow label="État financier" value={year.financeLocked ? 'Verrouillé' : 'Ouvert'} />
        </DetailSection>
        <DetailSection title="Inscriptions en ligne" icon="ph--globe">
          <div className="rounded-lg border border-border p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-fg-muted">Période publique</span>
              <StatusBadge tone={year.status === 'planned' ? 'success' : 'neutral'}>
                {year.status === 'planned' ? 'Ouverte' : 'Fermée'}
              </StatusBadge>
            </div>
            <p className="mt-2 text-sm font-semibold text-fg-title">
              {year.enrollmentStartDate} — {year.enrollmentEndDate}
            </p>
            <p className="mt-1 text-xs text-fg-muted">{year.enrollments} dossiers enregistrés</p>
          </div>
        </DetailSection>
        <DetailSection title="Données liées" icon="ph--database">
          <div className="grid grid-cols-3 gap-2">
            <Metric label="Élèves" value={String(year.students)} />
            <Metric label="Classes" value={String(year.classes)} />
            <Metric label="Dossiers" value={String(year.enrollments)} />
          </div>
        </DetailSection>
        {year.status === 'closed' ? (
          <div className="rounded-lg border border-warning/20 bg-warning/10 p-3 text-xs leading-relaxed text-warning">
            <span aria-hidden="true" className="iconify ph--lock-key mr-1" />
            Cette année est en lecture seule. Elle ne peut plus être réactivée.
          </div>
        ) : null}
        <DetailSection title="Historique" icon="ph--clock-counter-clockwise">
          <div className="space-y-3">
            {year.timeline.map(entry => (
              <div key={entry.id} className="flex gap-3">
                <span
                  className={`mt-1.5 size-2 shrink-0 rounded-full ring-4 ${entry.tone === 'success' ? 'bg-success ring-success/10' : entry.tone === 'warning' ? 'bg-warning ring-warning/10' : 'bg-info ring-info/10'}`}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-fg-title">{entry.title}</span>
                  <span className="block text-[11px] text-fg-muted">{entry.detail}</span>
                </span>
                <span className="whitespace-nowrap text-[10px] text-fg-muted">{entry.date}</span>
              </div>
            ))}
          </div>
        </DetailSection>
      </DetailPanelBody>
      <ActionFooter className="justify-between">
        {year.status === 'active' ? (
          <Button variant="ghost" intent="gray" size="sm" onPress={onClose}>
            Préparer la clôture
          </Button>
        ) : (
          <span />
        )}
        {year.status === 'planned' ? (
          <Button variant="solid" intent="primary" size="sm" onPress={onActivate}>
            <span aria-hidden="true" className="iconify ph--check-circle" />
            Activer l’année
          </Button>
        ) : (
          <Button variant="outline" intent="gray" size="sm">
            <span aria-hidden="true" className="iconify ph--download-simple" />
            Exporter
          </Button>
        )}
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
      <span className="font-medium text-fg-title">{value}</span>
    </div>
  )
}
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface-background p-2 text-center">
      <p className="text-lg font-semibold text-fg-title">{value}</p>
      <p className="text-[10px] text-fg-muted">{label}</p>
    </div>
  )
}
