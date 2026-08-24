import { Button } from '@schoolar/ui/jk/button'
import {
  ActionFooter,
  DetailPanel,
  DetailPanelBody,
  DetailPanelHeader,
} from '@schoolar/ui/layouts/detail-panel'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import type { SyncConflict } from '~/data/sync'

export function SyncConflictDetailPanel({
  conflict,
  onResolve,
}: {
  conflict: SyncConflict | null
  onResolve: (resolution: 'merge' | 'local' | 'cloud') => void
}) {
  if (!conflict) return null

  return (
    <DetailPanel ariaLabel={`Conflit ${conflict.title}`}>
      <DetailPanelHeader
        eyebrow={`${conflict.module} · ${conflict.entityId}`}
        title={conflict.title}
        description={conflict.detectedAt}
        status={
          <StatusBadge tone={conflict.status === 'resolved' ? 'success' : conflict.severity} dot>
            {conflict.status === 'resolved' ? 'Résolu' : 'À résoudre'}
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
        <div
          className={`rounded-xl border p-3 ${conflict.severity === 'danger' ? 'border-destructive/20 bg-destructive/10' : 'border-warning/20 bg-warning/10'}`}
        >
          <p className="text-xs font-semibold text-fg-title">Pourquoi ce conflit ?</p>
          <p className="mt-1 text-xs leading-5 text-fg-muted">{conflict.description}</p>
        </div>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-fg-muted">
            Comparaison des versions
          </h3>
          <div className="space-y-3">
            <VersionCard
              icon="ph--desktop"
              label={conflict.localLabel}
              value={conflict.localValue}
              meta={`Créée depuis ${conflict.deviceName}`}
              tone="primary"
            />
            <div className="flex items-center gap-2 px-3 text-[10px] font-medium uppercase tracking-wide text-fg-muted">
              <span className="h-px flex-1 bg-border" />
              différent de
              <span className="h-px flex-1 bg-border" />
            </div>
            <VersionCard
              icon="ph--cloud"
              label={conflict.cloudLabel}
              value={conflict.cloudValue}
              meta="Version validée par le serveur cloud"
              tone="info"
            />
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-fg-muted">
            Résolution recommandée
          </h3>
          <div className="rounded-xl border border-success/20 bg-success/10 p-3">
            <div className="flex items-start gap-2">
              <span aria-hidden="true" className="iconify ph--sparkle mt-0.5 text-success" />
              <p className="text-xs leading-5 text-fg">{conflict.recommendation}</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-fg-muted">
            Traçabilité
          </h3>
          <div className="space-y-2 text-xs">
            <DetailRow label="Détecté le" value={conflict.detectedAt} />
            <DetailRow label="Appareil source" value={conflict.deviceName} />
            <DetailRow label="Identifiant" value={conflict.id} mono />
          </div>
          <p className="mt-3 rounded-lg bg-surface-background p-3 text-[11px] leading-5 text-fg-muted">
            <span aria-hidden="true" className="iconify ph--shield-check mr-1.5" />
            {conflict.auditNote}
          </p>
        </section>
      </DetailPanelBody>

      {conflict.status === 'open' ? (
        <ActionFooter className="flex-col gap-2">
          <Button
            variant="solid"
            intent="primary"
            size="sm"
            className="w-full justify-center gap-2"
            onPress={() => onResolve('merge')}
          >
            <span aria-hidden="true" className="iconify ph--git-merge" />
            Appliquer la recommandation
          </Button>
          <div className="grid w-full grid-cols-2 gap-2">
            <Button
              variant="outline"
              intent="gray"
              size="sm"
              className="justify-center"
              onPress={() => onResolve('local')}
            >
              Garder local
            </Button>
            <Button
              variant="outline"
              intent="gray"
              size="sm"
              className="justify-center"
              onPress={() => onResolve('cloud')}
            >
              Garder cloud
            </Button>
          </div>
        </ActionFooter>
      ) : null}
    </DetailPanel>
  )
}

function VersionCard({
  icon,
  label,
  value,
  meta,
  tone,
}: {
  icon: string
  label: string
  value: string
  meta: string
  tone: 'primary' | 'info'
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="flex items-center gap-2">
        <span
          className={`flex size-8 items-center justify-center rounded-lg ${tone === 'primary' ? 'bg-primary/10 text-primary' : 'bg-info/10 text-info'}`}
        >
          <span aria-hidden="true" className={`iconify ${icon}`} />
        </span>
        <div>
          <p className="text-xs font-semibold text-fg-title">{label}</p>
          <p className="text-[10px] text-fg-muted">{meta}</p>
        </div>
      </div>
      <p className="mt-3 rounded-lg bg-surface-background p-3 text-xs leading-5 text-fg">{value}</p>
    </div>
  )
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-0">
      <span className="text-fg-muted">{label}</span>
      <span
        className={`text-right font-medium text-fg-title ${mono ? 'font-mono text-[11px]' : ''}`}
      >
        {value}
      </span>
    </div>
  )
}
