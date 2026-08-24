'use client'

import { Button } from '@schoolar/ui/jk/button'
import {
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from '@schoolar/ui/jk/popover'

import type { SyncState, SyncSummary } from '../shell/sidebar-types'
import { StatusBadge, type StatusBadgeTone } from './status-badge'

const stateConfig: Record<
  SyncState,
  { label: string; shortLabel: string; icon: string; tone: StatusBadgeTone }
> = {
  synced: {
    label: 'Toutes les données sont synchronisées',
    shortLabel: 'Synchronisé',
    icon: 'ph--check-circle',
    tone: 'success',
  },
  pending: {
    label: 'Des changements attendent la synchronisation',
    shortLabel: 'En attente',
    icon: 'ph--arrows-clockwise',
    tone: 'warning',
  },
  offline: {
    label: 'Connexion indisponible, travail local actif',
    shortLabel: 'Hors ligne',
    icon: 'ph--cloud-slash',
    tone: 'neutral',
  },
  error: {
    label: 'Une erreur de synchronisation demande votre attention',
    shortLabel: 'Erreur sync',
    icon: 'ph--warning-circle',
    tone: 'danger',
  },
}

interface SyncStatusIndicatorProps {
  summary: SyncSummary
  onSyncNow?: () => void
}

export function SyncStatusIndicator({ summary, onSyncNow }: SyncStatusIndicatorProps) {
  const config = stateConfig[summary.state]
  const pendingLabel = summary.pendingCount
    ? `${summary.pendingCount} changement${summary.pendingCount > 1 ? 's' : ''}`
    : config.shortLabel

  return (
    <Popover>
      <Button
        variant="none"
        size="none"
        className="rounded-ui outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        aria-label={`Synchronisation : ${pendingLabel}`}
      >
        <StatusBadge tone={config.tone} dot className="h-8 px-2.5">
          <span className="hidden sm:inline">{pendingLabel}</span>
          <span className="sm:hidden" aria-hidden="true">
            <span className={`iconify ${config.icon}`} />
          </span>
        </StatusBadge>
      </Button>
      <PopoverContent placement="bottom end" className="w-80 p-1">
        <PopoverHeader className="border-b border-border px-3 py-3">
          <PopoverTitle>État de synchronisation</PopoverTitle>
          <PopoverDescription>{config.label}</PopoverDescription>
        </PopoverHeader>
        <PopoverBody className="space-y-3 px-3 py-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-fg-muted">Dernière synchronisation</span>
            <span className="font-medium text-fg-title">
              {summary.lastSyncedAt ?? 'Pas encore disponible'}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-fg-muted">Éléments en attente</span>
            <span className="font-medium text-fg-title">{summary.pendingCount ?? 0}</span>
          </div>
          {summary.state !== 'synced' ? (
            <Button
              variant="outline"
              intent="gray"
              size="sm"
              className="w-full justify-center gap-2 text-primary"
              onPress={onSyncNow}
            >
              <span aria-hidden="true" className="iconify ph--arrows-clockwise" />
              Synchroniser maintenant
            </Button>
          ) : null}
        </PopoverBody>
      </PopoverContent>
    </Popover>
  )
}
