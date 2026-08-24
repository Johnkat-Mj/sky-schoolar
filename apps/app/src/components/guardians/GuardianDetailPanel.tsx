import { Button } from '@schoolar/ui/jk/button'
import {
  ActionFooter,
  DetailPanel,
  DetailPanelBody,
  DetailPanelHeader,
} from '@schoolar/ui/layouts/detail-panel'
import { MoneyAmount } from '@schoolar/ui/molecules/money-amount'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'

import type { Guardian, GuardianAccountStatus } from '~/data/guardians'

const accountConfig: Record<
  GuardianAccountStatus,
  { label: string; tone: StatusBadgeTone; description: string }
> = {
  active: {
    label: 'Compte actif',
    tone: 'success',
    description: 'Le parent peut accéder au portail et suivre ses enfants.',
  },
  invited: {
    label: 'Invitation envoyée',
    tone: 'warning',
    description: 'Le compte sera activé après confirmation du téléphone ou de l’email.',
  },
  none: {
    label: 'Sans compte',
    tone: 'neutral',
    description: 'La fiche parent existe, mais aucun accès au portail n’a encore été créé.',
  },
}

export function GuardianDetailPanel({
  guardian,
  onInvite,
  onLinkChild,
}: {
  guardian: Guardian | null
  onInvite: () => void
  onLinkChild: () => void
}) {
  if (!guardian) return null
  const account = accountConfig[guardian.accountStatus]
  const totalBalance = guardian.children.reduce((sum, child) => sum + child.balance, 0)

  return (
    <DetailPanel ariaLabel={`Détail de ${guardian.name}`}>
      <DetailPanelHeader
        eyebrow="Parent ou tuteur"
        title={guardian.name}
        description={`${guardian.children.length} enfant${guardian.children.length > 1 ? 's' : ''} lié${guardian.children.length > 1 ? 's' : ''}`}
        status={
          <StatusBadge tone={account.tone} dot>
            {account.label}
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
            {guardian.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-fg-title">{guardian.phone}</p>
            <p className="truncate text-xs text-fg-muted">
              {guardian.email ?? 'Aucune adresse email'}
            </p>
          </div>
        </div>

        <DetailSection title="Accès parent" icon="ph--device-mobile">
          <div className="rounded-lg border border-border bg-surface-background p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-fg-muted">État du compte</span>
              <StatusBadge tone={account.tone}>{account.label}</StatusBadge>
            </div>
            <p className="mt-2 text-xs leading-5 text-fg-muted">{account.description}</p>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="text-fg-muted">Dernière activité</span>
              <span className="font-medium text-fg-title">{guardian.lastActivity}</span>
            </div>
          </div>
        </DetailSection>

        <DetailSection title="Enfants liés" icon="ph--student">
          <div className="space-y-2">
            {guardian.children.map(child => (
              <div key={child.id} className="rounded-lg border border-border bg-background p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-fg-title">{child.name}</p>
                    <p className="mt-0.5 text-[11px] text-fg-muted">
                      {child.matricule} · {child.className}
                    </p>
                  </div>
                  <StatusBadge tone="neutral">{child.relation}</StatusBadge>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-xs">
                  <span className="text-fg-muted">Solde restant</span>
                  <MoneyAmount
                    amount={child.balance}
                    currency="USD"
                    className={child.balance > 0 ? 'font-semibold text-destructive' : 'text-success'}
                  />
                </div>
              </div>
            ))}
          </div>
          <Button
            variant="ghost"
            intent="gray"
            size="sm"
            className="mt-2 w-full gap-2"
            onPress={onLinkChild}
          >
            <span aria-hidden="true" className="iconify ph--link" />
            Lier un autre enfant
          </Button>
        </DetailSection>

        <DetailSection title="Coordonnées" icon="ph--address-book">
          <DetailRow label="Adresse" value={guardian.address} />
          <DetailRow label="Canal préféré" value={guardian.preferredChannel} />
          <DetailRow label="Fiche créée le" value={guardian.createdAt} />
        </DetailSection>

        <DetailSection title="Situation consolidée" icon="ph--wallet">
          <div className="flex items-center justify-between rounded-lg bg-surface-background p-3">
            <div>
              <p className="text-xs text-fg-muted">Solde des enfants liés</p>
              <p className="mt-0.5 text-[11px] text-fg-muted">Année active 2025—2026</p>
            </div>
            <MoneyAmount
              amount={totalBalance}
              currency="USD"
              className="text-lg font-semibold text-fg-title"
            />
          </div>
        </DetailSection>

        {guardian.notes ? (
          <DetailSection title="Note interne" icon="ph--note">
            <p className="rounded-lg bg-warning/10 p-3 text-xs leading-5 text-fg">
              {guardian.notes}
            </p>
          </DetailSection>
        ) : null}
      </DetailPanelBody>

      <ActionFooter className="justify-between">
        <Button variant="outline" intent="gray" size="sm" className="gap-2">
          <span aria-hidden="true" className="iconify ph--pencil-simple" />
          Modifier
        </Button>
        {guardian.accountStatus === 'active' ? (
          <Button variant="solid" intent="primary" size="sm" className="gap-2">
            <span aria-hidden="true" className="iconify ph--chat-circle-text" />
            Contacter
          </Button>
        ) : (
          <Button
            variant="solid"
            intent="primary"
            size="sm"
            className="gap-2"
            onPress={onInvite}
          >
            <span aria-hidden="true" className="iconify ph--paper-plane-tilt" />
            {guardian.accountStatus === 'invited' ? 'Renvoyer' : 'Inviter'}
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
