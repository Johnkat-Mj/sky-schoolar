import { Button } from '@schoolar/ui/jk/button'
import {
  ActionFooter,
  DetailPanel,
  DetailPanelBody,
  DetailPanelHeader,
} from '@schoolar/ui/layouts/detail-panel'
import { MoneyAmount } from '@schoolar/ui/molecules/money-amount'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'
import { StudentIdentity } from '@schoolar/ui/molecules/student-identity'

import { getStudentFullName, type Student } from '~/data/students'

const syncConfig: Record<
  Student['syncStatus'],
  { label: string; tone: StatusBadgeTone; icon: string }
> = {
  synced: { label: 'Synchronisé', tone: 'success', icon: 'ph--check-circle' },
  pending: { label: 'Sync en attente', tone: 'warning', icon: 'ph--arrows-clockwise' },
  error: { label: 'Erreur sync', tone: 'danger', icon: 'ph--warning-circle' },
}

export function StudentDetailPanel({ student }: { student: Student | null }) {
  if (!student) return null

  const fullName = getStudentFullName(student)
  const sync = syncConfig[student.syncStatus]

  return (
    <DetailPanel ariaLabel={`Détail de ${fullName}`}>
      <DetailPanelHeader
        eyebrow={student.matricule}
        title={fullName}
        description={`${student.className} · ${student.section}`}
        status={
          <StatusBadge tone={student.status === 'active' ? 'success' : 'neutral'} dot>
            {student.status === 'active' ? 'Actif' : 'Inactif'}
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
        <div className="rounded-xl border border-border bg-surface-background p-3">
          <StudentIdentity
            name={fullName}
            matricule={student.matricule}
            className={student.className}
            size="md"
          />
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="text-xs text-fg-muted">État des données</span>
            <StatusBadge tone={sync.tone}>
              <span aria-hidden="true" className={`iconify ${sync.icon}`} />
              {sync.label}
            </StatusBadge>
          </div>
        </div>

        <DetailSection title="Informations personnelles" icon="ph--identification-card">
          <DetailRow label="Genre" value={student.gender === 'F' ? 'Féminin' : 'Masculin'} />
          <DetailRow label="Date de naissance" value={student.birthDate} />
          <DetailRow label="Lieu de naissance" value={student.birthPlace} />
          <DetailRow label="Inscrit le" value={student.enrollmentDate} />
        </DetailSection>

        <DetailSection title="Parent ou tuteur" icon="ph--users">
          <div className="rounded-lg bg-surface-background px-3 py-2.5">
            <p className="text-sm font-semibold text-fg-title">{student.guardianName}</p>
            <p className="mt-0.5 text-xs text-fg-muted">{student.guardianRelation}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-fg">
              <span aria-hidden="true" className="iconify ph--phone" />
              {student.guardianPhone}
            </p>
          </div>
        </DetailSection>

        <DetailSection title="Situation financière" icon="ph--wallet">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-surface-background p-3">
              <p className="text-[11px] text-fg-muted">Solde restant</p>
              <MoneyAmount
                amount={student.balance}
                currency={student.currency}
                className="mt-1 block text-lg font-semibold text-fg-title"
              />
            </div>
            <div className="rounded-lg bg-surface-background p-3">
              <p className="text-[11px] text-fg-muted">Assiduité</p>
              <p className="mt-1 text-lg font-semibold text-fg-title">{student.attendanceRate} %</p>
            </div>
          </div>
          {student.recentPayments.length ? (
            <div className="mt-3 space-y-2">
              {student.recentPayments.map(payment => (
                <div
                  key={payment.receipt}
                  className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium text-fg-title">
                      {payment.label}
                    </span>
                    <span className="block text-[11px] text-fg-muted">
                      {payment.receipt} · {payment.date}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-fg-title">{payment.amount}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-fg-muted">Aucun paiement récent enregistré.</p>
          )}
        </DetailSection>

        <DetailSection title="Historique scolaire" icon="ph--clock-counter-clockwise">
          <div className="space-y-3">
            {student.enrollmentHistory.map((entry, index) => (
              <div key={`${entry.year}-${entry.className}`} className="relative flex gap-3 pl-1">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary ring-4 ring-primary/10" />
                {index < student.enrollmentHistory.length - 1 ? (
                  <span className="absolute left-[7px] top-4 h-[calc(100%+2px)] w-px bg-border" />
                ) : null}
                <span className="min-w-0 pb-1">
                  <span className="block text-xs font-semibold text-fg-title">
                    {entry.className}
                  </span>
                  <span className="block text-[11px] text-fg-muted">
                    {entry.year} · {entry.result}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </DetailSection>
      </DetailPanelBody>

      <ActionFooter className="justify-between">
        <Button variant="outline" intent="gray" size="sm" className="gap-2">
          <span aria-hidden="true" className="iconify ph--pencil-simple" />
          Modifier
        </Button>
        <Button variant="solid" intent="primary" size="sm" className="gap-2">
          <span aria-hidden="true" className="iconify ph--receipt" />
          Encaisser
        </Button>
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
  children: React.ReactNode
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
