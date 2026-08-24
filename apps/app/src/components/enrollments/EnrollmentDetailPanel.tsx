import type { ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import {
  ActionFooter,
  DetailPanel,
  DetailPanelBody,
  DetailPanelHeader,
} from '@schoolar/ui/layouts/detail-panel'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import {
  getDocumentProgress,
  getEnrollmentStudentName,
  type Enrollment,
  type EnrollmentDocumentStatus,
  type EnrollmentStatus,
} from '~/data/enrollments'

const statusConfig: Record<
  EnrollmentStatus,
  { label: string; tone: StatusBadgeTone; icon: string }
> = {
  draft: { label: 'Brouillon', tone: 'neutral', icon: 'ph--pencil-simple' },
  pending: { label: 'En attente', tone: 'warning', icon: 'ph--clock' },
  incomplete: { label: 'À compléter', tone: 'warning', icon: 'ph--file-dashed' },
  validated: { label: 'Validée', tone: 'info', icon: 'ph--seal-check' },
  rejected: { label: 'Rejetée', tone: 'danger', icon: 'ph--x-circle' },
  active: { label: 'Active', tone: 'success', icon: 'ph--check-circle' },
}

const requestTypeConfig: Record<
  Enrollment['requestType'],
  { label: string; shortLabel: string; icon: string }
> = {
  new: { label: 'Nouvelle inscription', shortLabel: 'Inscription', icon: 'ph--user-plus' },
  reenrollment: {
    label: 'Réinscription',
    shortLabel: 'Réinscription',
    icon: 'ph--arrows-clockwise',
  },
  special: { label: 'Inscription spéciale', shortLabel: 'Spéciale', icon: 'ph--arrow-square-in' },
}

const documentConfig: Record<
  EnrollmentDocumentStatus,
  { label: string; tone: StatusBadgeTone; icon: string }
> = {
  verified: { label: 'Vérifié', tone: 'success', icon: 'ph--check-circle' },
  review: { label: 'À vérifier', tone: 'warning', icon: 'ph--magnifying-glass' },
  missing: { label: 'Manquant', tone: 'danger', icon: 'ph--warning-circle' },
}

interface EnrollmentDetailPanelProps {
  enrollment: Enrollment | null
  onStatusChange: (status: EnrollmentStatus) => void
}

export function EnrollmentDetailPanel({ enrollment, onStatusChange }: EnrollmentDetailPanelProps) {
  if (!enrollment) return null

  const studentName = getEnrollmentStudentName(enrollment)
  const status = statusConfig[enrollment.status]
  const requestType = requestTypeConfig[enrollment.requestType]
  const progress = getDocumentProgress(enrollment)

  return (
    <DetailPanel ariaLabel={`Détail du dossier ${enrollment.dossierNumber}`}>
      <DetailPanelHeader
        eyebrow={enrollment.dossierNumber}
        title={studentName}
        description={`${requestType.label} · ${enrollment.requestedClass}`}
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
        <section className="rounded-xl border border-border bg-surface-background p-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <span aria-hidden="true" className={`iconify ${requestType.icon} text-lg`} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-fg-title">{requestType.label}</span>
              <span className="mt-0.5 block text-xs text-fg-muted">
                {enrollment.origin === 'staff' ? 'Créée par le staff' : 'Soumise en ligne'}
              </span>
            </span>
            <StatusBadge
              tone={
                enrollment.syncStatus === 'synced'
                  ? 'success'
                  : enrollment.syncStatus === 'error'
                    ? 'danger'
                    : 'warning'
              }
            >
              <span
                aria-hidden="true"
                className={`iconify ${enrollment.syncStatus === 'synced' ? 'ph--cloud-check' : enrollment.syncStatus === 'error' ? 'ph--cloud-x' : 'ph--cloud-arrow-up'}`}
              />
              {enrollment.syncStatus === 'synced'
                ? 'Sync'
                : enrollment.syncStatus === 'error'
                  ? 'Erreur'
                  : 'En attente'}
            </StatusBadge>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs">
            <DetailMetric label="Classe demandée" value={enrollment.requestedClass} />
            <DetailMetric label="Soumis le" value={enrollment.submittedAt ?? 'Non soumis'} />
          </div>
        </section>

        {enrollment.duplicateWarning ? (
          <div className="flex gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
            <span aria-hidden="true" className="iconify ph--warning shrink-0 text-base" />
            <p>{enrollment.duplicateWarning}</p>
          </div>
        ) : null}

        <DetailSection title="Élève" icon="ph--student">
          <DetailRow label="Nom complet" value={studentName} />
          <DetailRow
            label="Genre"
            value={enrollment.studentGender === 'F' ? 'Féminin' : 'Masculin'}
          />
          <DetailRow label="Date de naissance" value={enrollment.birthDate} />
          <DetailRow label="Lieu de naissance" value={enrollment.birthPlace} />
          {enrollment.previousClass ? (
            <DetailRow label="Classe précédente" value={enrollment.previousClass} />
          ) : null}
          {enrollment.previousSchool ? (
            <DetailRow label="École précédente" value={enrollment.previousSchool} />
          ) : null}
        </DetailSection>

        <DetailSection title="Parent ou tuteur" icon="ph--users">
          <div className="rounded-lg bg-surface-background px-3 py-2.5">
            <p className="text-sm font-semibold text-fg-title">{enrollment.guardianName}</p>
            <p className="mt-0.5 text-xs text-fg-muted">{enrollment.guardianRelation}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-fg">
              <span aria-hidden="true" className="iconify ph--phone" />
              {enrollment.guardianPhone}
            </p>
            {enrollment.guardianEmail ? (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-fg">
                <span aria-hidden="true" className="iconify ph--envelope" />
                {enrollment.guardianEmail}
              </p>
            ) : null}
          </div>
        </DetailSection>

        <DetailSection
          title={`Documents · ${progress.completed}/${progress.total}`}
          icon="ph--files"
        >
          <div className="space-y-2">
            {enrollment.documents.map(document => {
              const config = documentConfig[document.status]
              return (
                <button
                  key={document.id}
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-left hover:bg-surface-background"
                >
                  <span aria-hidden="true" className="iconify ph--file-text text-fg-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-fg-title">
                      {document.name}
                    </span>
                    <span className="block truncate text-[11px] text-fg-muted">
                      {document.fileName ?? 'Aucun fichier'}
                    </span>
                  </span>
                  <StatusBadge tone={config.tone} className="h-5 px-1.5 text-[10px]">
                    <span aria-hidden="true" className={`iconify ${config.icon}`} />
                    {config.label}
                  </StatusBadge>
                </button>
              )
            })}
          </div>
        </DetailSection>

        {enrollment.internalNote ? (
          <DetailSection title="Note interne" icon="ph--note-pencil">
            <p className="rounded-lg bg-surface-background p-3 text-xs leading-relaxed text-fg">
              {enrollment.internalNote}
            </p>
          </DetailSection>
        ) : null}

        <DetailSection title="Historique du dossier" icon="ph--clock-counter-clockwise">
          <div className="space-y-3">
            {enrollment.timeline.map((entry, index) => (
              <div key={entry.id} className="relative flex gap-3 pl-1">
                <span
                  className={`mt-1.5 size-2 shrink-0 rounded-full ring-4 ${entry.tone === 'success' ? 'bg-success ring-success/10' : entry.tone === 'warning' ? 'bg-warning ring-warning/10' : entry.tone === 'danger' ? 'bg-destructive ring-destructive/10' : 'bg-primary ring-primary/10'}`}
                />
                {index < enrollment.timeline.length - 1 ? (
                  <span className="absolute left-[7px] top-4 h-[calc(100%+2px)] w-px bg-border" />
                ) : null}
                <span className="min-w-0 flex-1 pb-1">
                  <span className="block text-xs font-semibold text-fg-title">{entry.title}</span>
                  <span className="block text-[11px] text-fg-muted">{entry.detail}</span>
                </span>
                <span className="shrink-0 text-[10px] text-fg-muted">{entry.date}</span>
              </div>
            ))}
          </div>
        </DetailSection>
      </DetailPanelBody>

      <EnrollmentActions enrollment={enrollment} onStatusChange={onStatusChange} />
    </DetailPanel>
  )
}

function EnrollmentActions({
  enrollment,
  onStatusChange,
}: {
  enrollment: Enrollment
  onStatusChange: (status: EnrollmentStatus) => void
}) {
  if (enrollment.status === 'draft') {
    return (
      <ActionFooter>
        <Button variant="outline" intent="gray" size="sm">
          Modifier
        </Button>
        <Button
          variant="solid"
          intent="primary"
          size="sm"
          onPress={() => onStatusChange('pending')}
        >
          Soumettre
        </Button>
      </ActionFooter>
    )
  }
  if (enrollment.status === 'pending') {
    return (
      <ActionFooter className="justify-between">
        <Button
          variant="ghost"
          intent="gray"
          size="sm"
          onPress={() => onStatusChange('rejected')}
        >
          Rejeter
        </Button>
        <div className="flex gap-2">
          <Button
            variant="outline"
            intent="gray"
            size="sm"
            onPress={() => onStatusChange('incomplete')}
          >
            Complément
          </Button>
          <Button
            variant="solid"
            intent="primary"
            size="sm"
            onPress={() => onStatusChange('validated')}
          >
            Valider
          </Button>
        </div>
      </ActionFooter>
    )
  }
  if (enrollment.status === 'incomplete') {
    return (
      <ActionFooter className="justify-between">
        <Button variant="outline" intent="gray" size="sm">
          <span aria-hidden="true" className="iconify ph--paper-plane-tilt" /> Relancer
        </Button>
        <Button
          variant="solid"
          intent="primary"
          size="sm"
          onPress={() => onStatusChange('pending')}
        >
          Reprendre la revue
        </Button>
      </ActionFooter>
    )
  }
  if (enrollment.status === 'validated') {
    return (
      <ActionFooter className="justify-between">
        <Button variant="outline" intent="gray" size="sm">
          <span aria-hidden="true" className="iconify ph--chalkboard" /> Assigner
        </Button>
        <Button
          variant="solid"
          intent="primary"
          size="sm"
          onPress={() => onStatusChange('active')}
        >
          <span aria-hidden="true" className="iconify ph--check-circle" /> Activer
        </Button>
      </ActionFooter>
    )
  }
  if (enrollment.status === 'rejected') {
    return (
      <ActionFooter className="justify-between">
        <Button variant="outline" intent="gray" size="sm">
          <span aria-hidden="true" className="iconify ph--download-simple" /> Dossier
        </Button>
        <Button
          variant="solid"
          intent="primary"
          size="sm"
          onPress={() => onStatusChange('pending')}
        >
          Rouvrir
        </Button>
      </ActionFooter>
    )
  }
  return (
    <ActionFooter className="justify-between">
      <Button variant="outline" intent="gray" size="sm">
        <span aria-hidden="true" className="iconify ph--download-simple" /> Dossier
      </Button>
      <Button variant="solid" intent="primary" size="sm">
        <span aria-hidden="true" className="iconify ph--student" /> Voir l’élève
      </Button>
    </ActionFooter>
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

function DetailMetric({ label, value }: { label: string; value: string }) {
  return (
    <span className="min-w-0">
      <span className="block text-[10px] uppercase tracking-wide text-fg-muted">{label}</span>
      <span className="mt-0.5 block truncate font-medium text-fg-title">{value}</span>
    </span>
  )
}
