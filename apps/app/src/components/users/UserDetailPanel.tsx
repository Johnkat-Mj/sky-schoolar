import { Button } from '@schoolar/ui/jk/button'
import {
  ActionFooter,
  DetailPanel,
  DetailPanelBody,
  DetailPanelHeader,
} from '@schoolar/ui/layouts/detail-panel'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import type { StaffUser, StaffUserStatus } from '~/data/users'

const userStatusConfig: Record<StaffUserStatus, { label: string; tone: StatusBadgeTone }> = {
  active: { label: 'Actif', tone: 'success' },
  invited: { label: 'Invité', tone: 'warning' },
  suspended: { label: 'Suspendu', tone: 'danger' },
}

export function UserDetailPanel({
  user,
  onToggleStatus,
  onResendInvite,
}: {
  user: StaffUser | null
  onToggleStatus: () => void
  onResendInvite: () => void
}) {
  if (!user) return null
  const status = userStatusConfig[user.status]

  return (
    <DetailPanel ariaLabel={`Détail de ${user.name}`}>
      <DetailPanelHeader
        eyebrow="Utilisateur de l’école"
        title={user.name}
        description={user.roleName}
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
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-background p-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {user.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-fg-title">{user.email}</p>
            <p className="truncate text-xs text-fg-muted">{user.phone}</p>
          </div>
        </div>

        <DetailSection title="Accès à l’école" icon="ph--key">
          <DetailRow label="Rôle" value={user.roleName} />
          <DetailRow label="Périmètre" value={user.accessScope} />
          <DetailRow label="Membre depuis" value={user.joinedAt} />
        </DetailSection>

        <DetailSection title="Sécurité" icon="ph--shield-check">
          <div className="space-y-2">
            <SecurityRow
              icon="ph--password"
              label="Authentification à deux facteurs"
              value={user.twoFactorEnabled ? 'Activée' : 'Non activée'}
              tone={user.twoFactorEnabled ? 'success' : 'warning'}
            />
            <SecurityRow
              icon="ph--clock-counter-clockwise"
              label="Dernière activité"
              value={user.lastActivity}
              tone="neutral"
            />
            <SecurityRow
              icon="ph--devices"
              label="Sessions ouvertes"
              value={user.status === 'active' ? '1 appareil' : 'Aucune'}
              tone="neutral"
            />
          </div>
        </DetailSection>

        <DetailSection title="Permissions effectives" icon="ph--lock-key-open">
          <div className="rounded-lg border border-border bg-surface-background p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-fg-title">Héritées du rôle</span>
              <StatusBadge tone="info">{user.roleName}</StatusBadge>
            </div>
            <p className="mt-2 text-xs leading-5 text-fg-muted">
              Les autorisations sont définies au niveau de cette école. Elles ne donnent pas accès
              aux modules non inclus dans l’abonnement.
            </p>
          </div>
        </DetailSection>

        {user.status === 'suspended' ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
            <p className="font-semibold">Accès suspendu</p>
            <p className="mt-1 leading-5">
              Toutes les sessions ont été révoquées. Les données et l’historique restent conservés.
            </p>
          </div>
        ) : null}
      </DetailPanelBody>

      <ActionFooter className="justify-between">
        <Button variant="outline" intent="gray" size="sm" className="gap-2">
          <span aria-hidden="true" className="iconify ph--pencil-simple" />
          Modifier
        </Button>
        {user.status === 'invited' ? (
          <Button
            variant="solid"
            intent="primary"
            size="sm"
            className="gap-2"
            onPress={onResendInvite}
          >
            <span aria-hidden="true" className="iconify ph--paper-plane-tilt" />
            Renvoyer l’invitation
          </Button>
        ) : (
          <Button
            variant={user.status === 'suspended' ? 'solid' : 'outline'}
            intent={user.status === 'suspended' ? 'primary' : 'destructive'}
            size="sm"
            className="gap-2"
            onPress={onToggleStatus}
          >
            <span
              aria-hidden="true"
              className={`iconify ${user.status === 'suspended' ? 'ph--check-circle' : 'ph--prohibit'}`}
            />
            {user.status === 'suspended' ? 'Réactiver' : 'Suspendre'}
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
    <div className="flex items-start justify-between gap-4 border-b border-border py-2 text-sm last:border-0">
      <span className="shrink-0 text-fg-muted">{label}</span>
      <span className="text-right font-medium text-fg-title">{value}</span>
    </div>
  )
}

function SecurityRow({
  icon,
  label,
  value,
  tone,
}: {
  icon: string
  label: string
  value: string
  tone: StatusBadgeTone
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
      <span className={`iconify ${icon} text-fg-muted`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-fg-title">{label}</p>
        <p className="mt-0.5 truncate text-[11px] text-fg-muted">{value}</p>
      </div>
      <StatusBadge tone={tone}>
        {tone === 'success' ? 'Protégé' : tone === 'warning' ? 'À faire' : 'Info'}
      </StatusBadge>
    </div>
  )
}
