import { useMemo, useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { Input } from '@schoolar/ui/jk/input'
import { Table, TableCell, TableColumn, TableColumns, TableRow, TableRows } from '@schoolar/ui/jk/table'
import { StatusBadge, type StatusBadgeTone } from '@schoolar/ui/molecules/status-badge'
import { useDashContext } from '@schoolar/ui/shell/dash-provider'

import { SyncConflictDetailPanel } from '~/components/sync/SyncConflictDetailPanel'
import {
  initialSyncBatches,
  initialSyncConflicts,
  initialSyncEvents,
  syncDevices,
  type SyncBatch,
  type SyncConflict,
  type SyncDevice,
  type SyncEvent,
} from '~/data/sync'

export const Route = createFileRoute('/_app/$school/sync')({ component: SyncPage })

type SyncTab = 'overview' | 'queue' | 'history' | 'conflicts' | 'devices'
type SyncMode = 'automatic' | 'manual'

const eventStatusConfig: Record<
  SyncEvent['status'],
  { label: string; tone: StatusBadgeTone; icon: string }
> = {
  pending: { label: 'En attente', tone: 'warning', icon: 'ph--clock' },
  failed: { label: 'Erreur', tone: 'danger', icon: 'ph--warning-circle' },
  synced: { label: 'Synchronisé', tone: 'success', icon: 'ph--check-circle' },
}

const batchStatusConfig: Record<SyncBatch['status'], { label: string; tone: StatusBadgeTone }> = {
  success: { label: 'Réussie', tone: 'success' },
  partial: { label: 'Partielle', tone: 'warning' },
  failed: { label: 'Échec', tone: 'danger' },
}

function SyncPage() {
  const [tab, setTab] = useState<SyncTab>('overview')
  const [mode, setMode] = useState<SyncMode>('automatic')
  const [events, setEvents] = useState(initialSyncEvents)
  const [batches, setBatches] = useState(initialSyncBatches)
  const [conflicts, setConflicts] = useState(initialSyncConflicts)
  const [selectedConflictId, setSelectedConflictId] = useState<string | null>(
    conflicts[0]?.id ?? null,
  )
  const [query, setQuery] = useState('')
  const [isSyncing, setIsSyncing] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const { openDetailPanel } = useDashContext()

  const pendingEvents = events.filter(event => event.status === 'pending')
  const failedEvents = events.filter(event => event.status === 'failed')
  const openConflicts = conflicts.filter(conflict => conflict.status === 'open')
  const selectedConflict = conflicts.find(conflict => conflict.id === selectedConflictId) ?? null
  const normalizedQuery = query.trim().toLocaleLowerCase('fr-FR')
  const filteredEvents = useMemo(
    () =>
      events.filter(
        event =>
          !normalizedQuery ||
          [event.eventType, event.label, event.entityId, event.module, event.actor].some(value =>
            value.toLocaleLowerCase('fr-FR').includes(normalizedQuery),
          ),
      ),
    [events, normalizedQuery],
  )

  const syncNow = () => {
    if (isSyncing) return
    setIsSyncing(true)
    window.setTimeout(() => {
      const uploaded = events.filter(event => event.status === 'pending').length
      setEvents(current =>
        current.map(event =>
          event.status === 'pending' ? { ...event, status: 'synced' as const, attempts: 1 } : event,
        ),
      )
      setBatches(current => [
        {
          id: `batch-${Date.now()}`,
          startedAt: 'À l’instant',
          duration: '4 s',
          uploaded,
          downloaded: 5,
          conflicts: 0,
          status: uploaded ? ('success' as const) : ('partial' as const),
          trigger: 'Manuelle' as const,
          deviceName: 'Secrétariat principal',
        },
        ...current,
      ])
      setIsSyncing(false)
      setNotice(
        uploaded
          ? `${uploaded} événement${uploaded > 1 ? 's' : ''} envoyé${uploaded > 1 ? 's' : ''} au cloud avec succès.`
          : 'Aucun nouvel événement à envoyer. Les données cloud ont été actualisées.',
      )
    }, 650)
  }

  const retryEvent = (event: SyncEvent) => {
    setEvents(current =>
      current.map(item =>
        item.id === event.id
          ? { ...item, status: 'pending' as const, attempts: item.attempts + 1, error: undefined }
          : item,
      ),
    )
    setNotice(`${event.label} a été replacé dans la file d’envoi.`)
  }

  const selectConflict = (conflict: SyncConflict) => {
    setSelectedConflictId(conflict.id)
    openDetailPanel()
  }

  const resolveConflict = (resolution: 'merge' | 'local' | 'cloud') => {
    if (!selectedConflict) return
    setConflicts(current =>
      current.map(conflict =>
        conflict.id === selectedConflict.id
          ? { ...conflict, status: 'resolved' as const }
          : conflict,
      ),
    )
    const resolutionLabel =
      resolution === 'merge'
        ? 'La recommandation a été appliquée'
        : resolution === 'local'
          ? 'La version locale a été conservée'
          : 'La version cloud a été conservée'
    setNotice(`${resolutionLabel} pour « ${selectedConflict.title} ».`)
  }

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
        <div className="border-b border-border px-4 py-3 lg:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-52 flex-1 sm:max-w-lg">
              <span
                aria-hidden="true"
                className="iconify ph--magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
              />
              <Input
                aria-label="Rechercher un événement de synchronisation"
                value={query}
                onChange={event => setQuery(event.currentTarget.value)}
                placeholder="Rechercher un événement, module ou identifiant"
                className="w-full ps-9"
              />
            </div>
            <div className="flex items-center rounded-lg border border-border bg-surface-background p-0.5">
              <ModeButton active={mode === 'automatic'} onClick={() => setMode('automatic')}>
                Automatique
              </ModeButton>
              <ModeButton active={mode === 'manual'} onClick={() => setMode('manual')}>
                Manuel
              </ModeButton>
            </div>
            <Button
              variant="outline"
              intent="gray"
              size="sm"
              iconOnly
              aria-label="Exporter le diagnostic"
              onPress={() => setNotice('Diagnostic de synchronisation préparé pour l’export.')}
            >
              <span aria-hidden="true" className="iconify ph--download-simple" />
            </Button>
            <Button
              variant="solid"
              intent="primary"
              size="sm"
              className="gap-2"
              isDisabled={isSyncing}
              onPress={syncNow}
            >
              <span
                aria-hidden="true"
                className={`iconify ph--arrows-clockwise ${isSyncing ? 'animate-spin' : ''}`}
              />
              {isSyncing ? 'Synchronisation…' : 'Synchroniser maintenant'}
            </Button>
          </div>
        </div>

        <SyncTabs
          active={tab}
          onChange={setTab}
          counts={{
            queue: pendingEvents.length + failedEvents.length,
            conflicts: openConflicts.length,
          }}
        />

        <SyncSummary
          pending={pendingEvents.length}
          failed={failedEvents.length}
          conflicts={openConflicts.length}
          devices={syncDevices.filter(device => device.status === 'online').length}
        />

        {notice ? (
          <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-lg border border-success/20 bg-success/10 px-3 py-2 text-xs text-success lg:mx-6">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="iconify ph--check-circle" />
              {notice}
            </span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Fermer le message">
              <span aria-hidden="true" className="iconify ph--x" />
            </button>
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
          {tab === 'overview' ? (
            <Overview
              mode={mode}
              pending={pendingEvents.length}
              failed={failedEvents.length}
              conflicts={openConflicts}
              recentBatches={batches.slice(0, 3)}
              onSync={syncNow}
              onShowQueue={() => setTab('queue')}
              onShowConflicts={() => setTab('conflicts')}
              onSelectConflict={selectConflict}
            />
          ) : null}
          {tab === 'queue' ? <EventsTable events={filteredEvents} onRetry={retryEvent} /> : null}
          {tab === 'history' ? <HistoryTable batches={batches} /> : null}
          {tab === 'conflicts' ? (
            <ConflictsView
              conflicts={conflicts}
              selectedId={selectedConflictId}
              onSelect={selectConflict}
            />
          ) : null}
          {tab === 'devices' ? <DevicesView devices={syncDevices} /> : null}
        </div>
      </section>

      {tab === 'conflicts' || selectedConflict?.status === 'open' ? (
        <SyncConflictDetailPanel conflict={selectedConflict} onResolve={resolveConflict} />
      ) : null}
    </div>
  )
}

function SyncTabs({
  active,
  onChange,
  counts,
}: {
  active: SyncTab
  onChange: (tab: SyncTab) => void
  counts: { queue: number; conflicts: number }
}) {
  const tabs: Array<{ id: SyncTab; label: string; count?: number; tone?: 'warning' | 'danger' }> = [
    { id: 'overview', label: 'Vue d’ensemble' },
    { id: 'queue', label: 'File d’attente', count: counts.queue, tone: 'warning' },
    { id: 'history', label: 'Historique' },
    { id: 'conflicts', label: 'Conflits', count: counts.conflicts, tone: 'danger' },
    { id: 'devices', label: 'Appareils' },
  ]
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-border px-4 pt-2 lg:px-6">
      {tabs.map(item => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors ${active === item.id ? 'border-primary text-primary' : 'border-transparent text-fg-muted hover:text-fg-title'}`}
        >
          {item.label}
          {item.count ? (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${item.tone === 'danger' ? 'bg-destructive/15 text-destructive' : 'bg-warning/15 text-warning'}`}
            >
              {item.count}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  )
}

function SyncSummary({
  pending,
  failed,
  conflicts,
  devices,
}: {
  pending: number
  failed: number
  conflicts: number
  devices: number
}) {
  return (
    <div className="grid grid-cols-2 border-b border-border bg-surface-background lg:grid-cols-4">
      <SummaryItem label="En attente" value={pending} helper="événements locaux" tone="warning" />
      <SummaryItem label="Erreurs" value={failed} helper="à réessayer" tone="danger" />
      <SummaryItem label="Conflits" value={conflicts} helper="décision requise" tone="warning" />
      <SummaryItem
        label="Appareils en ligne"
        value={devices}
        helper={`${syncDevices.length} enregistrés`}
        tone="success"
      />
    </div>
  )
}

function Overview({
  mode,
  pending,
  failed,
  conflicts,
  recentBatches,
  onSync,
  onShowQueue,
  onShowConflicts,
  onSelectConflict,
}: {
  mode: SyncMode
  pending: number
  failed: number
  conflicts: SyncConflict[]
  recentBatches: SyncBatch[]
  onSync: () => void
  onShowQueue: () => void
  onShowConflicts: () => void
  onSelectConflict: (conflict: SyncConflict) => void
}) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5">
            <div className="flex items-start gap-4">
              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-success/10 text-xl text-success">
                <span aria-hidden="true" className="iconify ph--cloud-check" />
                <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-bg bg-success" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-fg-title">Connecté au cloud</h2>
                  <StatusBadge tone="success" dot>
                    Réseau stable
                  </StatusBadge>
                </div>
                <p className="mt-1 text-xs text-fg-muted">
                  Dernière synchronisation réussie : aujourd’hui à 09:04
                </p>
                <p className="mt-0.5 text-[11px] text-fg-muted">
                  Mode {mode === 'automatic' ? 'automatique' : 'manuel'} · prochaine tentative{' '}
                  {mode === 'automatic' ? 'dans moins d’une minute' : 'sur demande'}
                </p>
              </div>
            </div>
            <Button variant="outline" intent="gray" size="sm" onPress={onSync}>
              <span aria-hidden="true" className="iconify ph--arrows-clockwise" />
              Actualiser
            </Button>
          </div>
          <div className="p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
              Chemin de synchronisation
            </h3>
            <div className="mt-4 grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <FlowNode
                icon="ph--database"
                title="Base locale"
                subtitle="Chiffrée · prête"
                tone="primary"
              />
              <FlowArrow active />
              <FlowNode
                icon="ph--hard-drives"
                title="Serveur école"
                subtitle="Connecté · 12 ms"
                tone="info"
              />
              <FlowArrow active />
              <FlowNode
                icon="ph--cloud"
                title="Cloud Sky"
                subtitle="Disponible · 86 ms"
                tone="success"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 border-t border-border bg-surface-background text-center">
            <button
              type="button"
              onClick={onShowQueue}
              className="border-r border-border px-3 py-3 hover:bg-muted"
            >
              <span className="block text-lg font-semibold text-warning">{pending}</span>
              <span className="text-[10px] text-fg-muted">En attente</span>
            </button>
            <button
              type="button"
              onClick={onShowQueue}
              className="border-r border-border px-3 py-3 hover:bg-muted"
            >
              <span className="block text-lg font-semibold text-destructive">{failed}</span>
              <span className="text-[10px] text-fg-muted">Erreur</span>
            </button>
            <button type="button" onClick={onShowConflicts} className="px-3 py-3 hover:bg-muted">
              <span className="block text-lg font-semibold text-warning">{conflicts.length}</span>
              <span className="text-[10px] text-fg-muted">Conflits</span>
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-background p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-fg-title">Appareil actuel</h2>
              <p className="text-xs text-fg-muted">Identité locale et sécurité</p>
            </div>
            <StatusBadge tone="success" dot>
              Autorisé
            </StatusBadge>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-surface-background p-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <span aria-hidden="true" className="iconify ph--desktop-tower" />
            </span>
            <div>
              <p className="text-sm font-semibold text-fg-title">Secrétariat principal</p>
              <p className="text-[11px] text-fg-muted">Sky Desktop 0.1.0 · macOS</p>
            </div>
          </div>
          <div className="mt-3 space-y-1 text-xs">
            <InfoRow label="Device ID" value="DEV-LUM-SEC-01" mono />
            <InfoRow label="Curseur local" value="…0713-0912" mono />
            <InfoRow label="Plage de reçus" value="LUB1-000001 → 099999" />
            <InfoRow label="Base locale" value="Protégée" success />
          </div>
          <div className="mt-4 rounded-lg border border-info/20 bg-info/10 p-3 text-[11px] leading-5 text-fg-muted">
            <span aria-hidden="true" className="iconify ph--info mr-1 text-info" />
            Le cloud reste la source de vérité finale. Chaque opération locale est conservée dans
            l’audit.
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-border bg-background">
          <div className="flex items-center justify-between border-b border-border p-4">
            <div>
              <h2 className="text-sm font-semibold text-fg-title">Conflits à résoudre</h2>
              <p className="text-xs text-fg-muted">
                Une décision humaine protège les données sensibles
              </p>
            </div>
            <Button variant="ghost" intent="gray" size="sm" onPress={onShowConflicts}>
              Tout voir
            </Button>
          </div>
          <div className="divide-y divide-border">
            {conflicts.length ? (
              conflicts.slice(0, 2).map(conflict => (
                <button
                  key={conflict.id}
                  type="button"
                  onClick={() => onSelectConflict(conflict)}
                  className="flex w-full items-start gap-3 p-4 text-left hover:bg-surface-background"
                >
                  <span
                    className={`mt-0.5 flex size-8 items-center justify-center rounded-lg ${conflict.severity === 'danger' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning'}`}
                  >
                    <span aria-hidden="true" className="iconify ph--warning-diamond" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-fg-title">
                      {conflict.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-5 text-fg-muted">
                      {conflict.description}
                    </span>
                  </span>
                  <span aria-hidden="true" className="iconify ph--caret-right mt-2 text-fg-muted" />
                </button>
              ))
            ) : (
              <p className="p-6 text-center text-xs text-fg-muted">Aucun conflit ouvert.</p>
            )}
          </div>
        </section>
        <section className="rounded-xl border border-border bg-background">
          <div className="border-b border-border p-4">
            <h2 className="text-sm font-semibold text-fg-title">Activité récente</h2>
            <p className="text-xs text-fg-muted">Derniers lots échangés avec le cloud</p>
          </div>
          <div className="divide-y divide-border">
            {recentBatches.map(batch => {
              const status = batchStatusConfig[batch.status]
              return (
                <div key={batch.id} className="flex items-center gap-3 p-4">
                  <span
                    className={`flex size-8 items-center justify-center rounded-full ${batch.status === 'success' ? 'bg-success/10 text-success' : batch.status === 'partial' ? 'bg-warning/10 text-warning' : 'bg-destructive/10 text-destructive'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`iconify ${batch.status === 'success' ? 'ph--check' : 'ph--warning'}`}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-fg-title">
                      {batch.startedAt} · {batch.trigger}
                    </p>
                    <p className="text-[11px] text-fg-muted">
                      ↑ {batch.uploaded} envoyés · ↓ {batch.downloaded} reçus · {batch.duration}
                    </p>
                  </div>
                  <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <OfflineRules />
    </div>
  )
}

function EventsTable({
  events,
  onRetry,
}: {
  events: SyncEvent[]
  onRetry: (event: SyncEvent) => void
}) {
  if (!events.length)
    return (
      <EmptyState
        icon="ph--check-circle"
        title="File vide"
        description="Tous les événements locaux ont été traités."
      />
    )
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <Table aria-label="Événements de synchronisation">
        <TableColumns>
          <TableColumn id="event" isRowHeader className="min-w-72">
            Événement
          </TableColumn>
          <TableColumn id="module">Module</TableColumn>
          <TableColumn id="device" className="min-w-48">
            Appareil / auteur
          </TableColumn>
          <TableColumn id="date" className="min-w-40">
            Créé localement
          </TableColumn>
          <TableColumn id="attempts">Tentatives</TableColumn>
          <TableColumn id="status">Statut</TableColumn>
          <TableColumn id="action" className="w-24" />
        </TableColumns>
        <TableRows items={events}>
          {event => {
            const status = eventStatusConfig[event.status]
            return (
              <TableRow id={event.id}>
                <TableCell>
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${event.status === 'failed' ? 'bg-destructive/10 text-destructive' : event.status === 'pending' ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'}`}
                    >
                      <span aria-hidden="true" className={`iconify ${status.icon}`} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-fg-title">{event.label}</p>
                      <p className="font-mono text-[10px] text-fg-muted">
                        {event.eventType} · {event.entityId} · {event.size}
                      </p>
                      {event.error ? (
                        <p className="mt-1 text-[11px] text-destructive">{event.error}</p>
                      ) : null}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge tone="neutral">{event.module}</StatusBadge>
                </TableCell>
                <TableCell>
                  <span className="block text-xs font-medium text-fg-title">
                    {event.deviceName}
                  </span>
                  <span className="text-[11px] text-fg-muted">{event.actor}</span>
                </TableCell>
                <TableCell>
                  <span className="text-xs text-fg-muted">{event.createdAt}</span>
                </TableCell>
                <TableCell>{event.attempts}</TableCell>
                <TableCell>
                  <StatusBadge tone={status.tone} dot>
                    {status.label}
                  </StatusBadge>
                </TableCell>
                <TableCell>
                  {event.status === 'failed' ? (
                    <Button
                      variant="outline"
                      intent="gray"
                      size="sm"
                      onPress={() => onRetry(event)}
                    >
                      Réessayer
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            )
          }}
        </TableRows>
      </Table>
    </div>
  )
}

function HistoryTable({ batches }: { batches: SyncBatch[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <Table aria-label="Historique de synchronisation">
        <TableColumns>
          <TableColumn id="batch" isRowHeader>
            Lot
          </TableColumn>
          <TableColumn id="started">Date</TableColumn>
          <TableColumn id="device" className="min-w-48">
            Appareil
          </TableColumn>
          <TableColumn id="trigger">Déclenchement</TableColumn>
          <TableColumn id="upload">Envoyés</TableColumn>
          <TableColumn id="download">Reçus</TableColumn>
          <TableColumn id="duration">Durée</TableColumn>
          <TableColumn id="status">Résultat</TableColumn>
        </TableColumns>
        <TableRows items={batches}>
          {batch => {
            const status = batchStatusConfig[batch.status]
            return (
              <TableRow id={batch.id}>
                <TableCell>
                  <span className="font-mono text-xs text-fg-title">{batch.id}</span>
                </TableCell>
                <TableCell>
                  <span className="text-xs text-fg-muted">{batch.startedAt}</span>
                </TableCell>
                <TableCell>
                  <span className="text-xs font-medium text-fg-title">{batch.deviceName}</span>
                </TableCell>
                <TableCell>{batch.trigger}</TableCell>
                <TableCell>↑ {batch.uploaded}</TableCell>
                <TableCell>↓ {batch.downloaded}</TableCell>
                <TableCell>{batch.duration}</TableCell>
                <TableCell>
                  <StatusBadge tone={status.tone} dot>
                    {status.label}
                  </StatusBadge>
                </TableCell>
              </TableRow>
            )
          }}
        </TableRows>
      </Table>
    </div>
  )
}

function ConflictsView({
  conflicts,
  selectedId,
  onSelect,
}: {
  conflicts: SyncConflict[]
  selectedId: string | null
  onSelect: (conflict: SyncConflict) => void
}) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-warning/20 bg-warning/10 p-4">
        <h2 className="text-sm font-semibold text-fg-title">Résolution contrôlée</h2>
        <p className="mt-1 text-xs leading-5 text-fg-muted">
          Aucune version n’est écrasée automatiquement. Chaque décision est enregistrée avec
          l’utilisateur, l’appareil et les deux valeurs comparées.
        </p>
      </div>
      {conflicts.map(conflict => (
        <button
          key={conflict.id}
          type="button"
          onClick={() => onSelect(conflict)}
          data-state={selectedId === conflict.id ? 'active' : 'inactive'}
          className="grid w-full gap-4 rounded-xl border border-border bg-background p-4 text-left shadow-sm hover:border-primary/30 fx-active:border-primary/40 fx-active:bg-primary/5 md:grid-cols-[auto_1fr_auto] md:items-center"
        >
          <span
            className={`flex size-10 items-center justify-center rounded-xl ${conflict.status === 'resolved' ? 'bg-success/10 text-success' : conflict.severity === 'danger' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning'}`}
          >
            <span
              aria-hidden="true"
              className={`iconify ${conflict.status === 'resolved' ? 'ph--check-circle' : 'ph--warning-diamond'}`}
            />
          </span>
          <span>
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-fg-title">{conflict.title}</span>
              <StatusBadge tone={conflict.status === 'resolved' ? 'success' : conflict.severity}>
                {conflict.status === 'resolved' ? 'Résolu' : conflict.module}
              </StatusBadge>
            </span>
            <span className="mt-1 block text-xs text-fg-muted">{conflict.description}</span>
            <span className="mt-1 block font-mono text-[10px] text-fg-muted">
              {conflict.id} · {conflict.deviceName} · {conflict.detectedAt}
            </span>
          </span>
          <span className="flex items-center gap-2 text-xs font-medium text-primary">
            {conflict.status === 'resolved' ? 'Voir la décision' : 'Résoudre'}
            <span aria-hidden="true" className="iconify ph--caret-right" />
          </span>
        </button>
      ))}
    </div>
  )
}

function DevicesView({ devices }: { devices: SyncDevice[] }) {
  const deviceIcon: Record<SyncDevice['kind'], string> = {
    desktop: 'ph--desktop-tower',
    browser: 'ph--browser',
    server: 'ph--hard-drives',
  }
  return (
    <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
      {devices.map(device => (
        <article key={device.id} className="rounded-xl border border-border bg-background p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <span
              className={`flex size-10 items-center justify-center rounded-xl ${device.status === 'online' ? 'bg-success/10 text-success' : device.status === 'revoked' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-fg-muted'}`}
            >
              <span aria-hidden="true" className={`iconify ${deviceIcon[device.kind]}`} />
            </span>
            <div className="flex gap-1.5">
              {device.current ? <StatusBadge tone="info">Cet appareil</StatusBadge> : null}
              <StatusBadge
                tone={
                  device.status === 'online'
                    ? 'success'
                    : device.status === 'revoked'
                      ? 'danger'
                      : 'neutral'
                }
                dot
              >
                {device.status === 'online'
                  ? 'En ligne'
                  : device.status === 'revoked'
                    ? 'Révoqué'
                    : 'Hors ligne'}
              </StatusBadge>
            </div>
          </div>
          <h2 className="mt-3 text-sm font-semibold text-fg-title">{device.name}</h2>
          <p className="text-xs text-fg-muted">
            {device.location} · {device.version}
          </p>
          <div className="mt-4 space-y-1 border-t border-border pt-3 text-xs">
            <InfoRow label="Dernière activité" value={device.lastSeen} />
            <InfoRow label="Curseur" value={device.lastCursor.slice(-14)} mono />
            <InfoRow
              label="En attente"
              value={`${device.pendingEvents} événement${device.pendingEvents > 1 ? 's' : ''}`}
            />
            <InfoRow
              label="Confiance"
              value={device.trusted ? 'Appareil autorisé' : 'Accès supprimé'}
              success={device.trusted}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button
              variant="ghost"
              intent={device.status === 'revoked' ? 'gray' : 'gray'}
              size="sm"
            >
              {device.status === 'revoked' ? 'Réautoriser' : 'Gérer'}
            </Button>
          </div>
        </article>
      ))}
    </div>
  )
}

function OfflineRules() {
  return (
    <section className="rounded-xl border border-border bg-background">
      <div className="border-b border-border p-4">
        <h2 className="text-sm font-semibold text-fg-title">Disponibilité hors ligne</h2>
        <p className="text-xs text-fg-muted">
          Les opérations sensibles restent volontairement réservées au cloud.
        </p>
      </div>
      <div className="grid gap-0 md:grid-cols-2">
        <div className="border-b border-border p-4 md:border-b-0 md:border-r">
          <h3 className="flex items-center gap-2 text-xs font-semibold text-success">
            <span aria-hidden="true" className="iconify ph--check-circle" />
            Disponible hors ligne
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Élèves', 'Inscriptions', 'Classes', 'Frais applicables', 'Paiements', 'Reçus'].map(
              item => (
                <StatusBadge key={item} tone="success">
                  {item}
                </StatusBadge>
              ),
            )}
          </div>
        </div>
        <div className="p-4">
          <h3 className="flex items-center gap-2 text-xs font-semibold text-warning">
            <span aria-hidden="true" className="iconify ph--cloud-warning" />
            Connexion requise
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              'Rôles complets',
              'Devise de base',
              'Clôture d’année',
              'Rapprochement bancaire',
              'Suppression structure',
            ].map(item => (
              <StatusBadge key={item} tone="warning">
                {item}
              </StatusBadge>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function FlowNode({
  icon,
  title,
  subtitle,
  tone,
}: {
  icon: string
  title: string
  subtitle: string
  tone: 'primary' | 'info' | 'success'
}) {
  const toneClass =
    tone === 'primary'
      ? 'bg-primary/10 text-primary'
      : tone === 'info'
        ? 'bg-info/10 text-info'
        : 'bg-success/10 text-success'
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-background p-3">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${toneClass}`}>
        <span aria-hidden="true" className={`iconify ${icon}`} />
      </span>
      <span>
        <span className="block text-xs font-semibold text-fg-title">{title}</span>
        <span className="block text-[10px] text-fg-muted">{subtitle}</span>
      </span>
    </div>
  )
}
function FlowArrow({ active }: { active?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`iconify ph--arrow-right hidden sm:block ${active ? 'text-success' : 'text-fg-muted'}`}
    />
  )
}
function InfoRow({
  label,
  value,
  mono,
  success,
}: {
  label: string
  value: string
  mono?: boolean
  success?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-0">
      <span className="text-fg-muted">{label}</span>
      <span
        className={`text-right font-medium ${success ? 'text-success' : 'text-fg-title'} ${mono ? 'font-mono text-[10px]' : ''}`}
      >
        {value}
      </span>
    </div>
  )
}
function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${active ? 'bg-background text-primary shadow-sm' : 'text-fg-muted hover:text-fg-title'}`}
    >
      {children}
    </button>
  )
}
function SummaryItem({
  label,
  value,
  helper,
  tone,
}: {
  label: string
  value: number
  helper: string
  tone: 'success' | 'warning' | 'danger'
}) {
  const valueClass =
    tone === 'success' ? 'text-success' : tone === 'danger' ? 'text-destructive' : 'text-warning'
  return (
    <div className="border-b border-r border-border px-4 py-3 last:border-r-0 lg:border-b-0 lg:px-6">
      <p className="text-[11px] font-medium uppercase tracking-wide text-fg-muted">{label}</p>
      <div className="mt-1 flex items-end gap-2">
        <p className={`text-xl font-semibold ${valueClass}`}>{value}</p>
        <p className="pb-0.5 text-[10px] text-fg-muted">{helper}</p>
      </div>
    </div>
  )
}
function EmptyState({
  icon,
  title,
  description,
}: {
  icon: string
  title: string
  description: string
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-success/10 text-xl text-success">
        <span aria-hidden="true" className={`iconify ${icon}`} />
      </span>
      <h2 className="mt-3 text-sm font-semibold text-fg-title">{title}</h2>
      <p className="mt-1 text-xs text-fg-muted">{description}</p>
    </div>
  )
}
