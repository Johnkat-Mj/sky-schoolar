export type SyncEventStatus = 'pending' | 'failed' | 'synced'
export type SyncBatchStatus = 'success' | 'partial' | 'failed'
export type SyncConflictStatus = 'open' | 'resolved'
export type SyncDeviceStatus = 'online' | 'offline' | 'revoked'

export interface SyncEvent {
  id: string
  eventType: string
  label: string
  entityId: string
  module: 'Élèves' | 'Inscriptions' | 'Paiements' | 'Parents' | 'Frais'
  createdAt: string
  deviceName: string
  actor: string
  status: SyncEventStatus
  attempts: number
  size: string
  error?: string
}

export interface SyncBatch {
  id: string
  startedAt: string
  duration: string
  uploaded: number
  downloaded: number
  conflicts: number
  status: SyncBatchStatus
  trigger: 'Automatique' | 'Manuelle'
  deviceName: string
}

export interface SyncConflict {
  id: string
  title: string
  description: string
  module: string
  entityId: string
  detectedAt: string
  deviceName: string
  severity: 'warning' | 'danger'
  status: SyncConflictStatus
  localLabel: string
  localValue: string
  cloudLabel: string
  cloudValue: string
  recommendation: string
  auditNote: string
}

export interface SyncDevice {
  id: string
  name: string
  kind: 'desktop' | 'browser' | 'server'
  location: string
  version: string
  lastSeen: string
  lastCursor: string
  pendingEvents: number
  status: SyncDeviceStatus
  current?: boolean
  trusted: boolean
}

export const initialSyncEvents: SyncEvent[] = [
  {
    id: 'evt-001',
    eventType: 'payment.created',
    label: 'Paiement REC-2026-CSE-LUB1-000041',
    entityId: 'PAY-8421',
    module: 'Paiements',
    createdAt: 'Aujourd’hui, 09:26:14',
    deviceName: 'Bureau caisse 01',
    actor: 'Clarisse Banza',
    status: 'pending',
    attempts: 0,
    size: '2,4 Ko',
  },
  {
    id: 'evt-002',
    eventType: 'student.created',
    label: 'Nouvel élève Esther Mumba',
    entityId: 'STD-LOCAL-9082',
    module: 'Élèves',
    createdAt: 'Aujourd’hui, 09:18:02',
    deviceName: 'Secrétariat principal',
    actor: 'Agnès Musonda',
    status: 'pending',
    attempts: 0,
    size: '4,8 Ko',
  },
  {
    id: 'evt-003',
    eventType: 'guardian.linked',
    label: 'Liaison Fabrice Kalala → Divine Kalala',
    entityId: 'LINK-001',
    module: 'Parents',
    createdAt: 'Aujourd’hui, 09:13:27',
    deviceName: 'Secrétariat principal',
    actor: 'Agnès Musonda',
    status: 'pending',
    attempts: 0,
    size: '1,2 Ko',
  },
  {
    id: 'evt-004',
    eventType: 'receipt.generated',
    label: 'Reçu REC-2026-CSE-LUB1-000039',
    entityId: 'REC-0039',
    module: 'Paiements',
    createdAt: 'Aujourd’hui, 08:54:10',
    deviceName: 'Bureau caisse 01',
    actor: 'Clarisse Banza',
    status: 'failed',
    attempts: 3,
    size: '18,6 Ko',
    error: 'Le fichier PDF local est temporairement indisponible.',
  },
  {
    id: 'evt-005',
    eventType: 'fee.updated',
    label: 'Barème Minerval secondaire',
    entityId: 'FEE-MIN-SEC',
    module: 'Frais',
    createdAt: 'Hier, 17:42:31',
    deviceName: 'Navigateur · Direction',
    actor: 'Grâce Kabeya',
    status: 'synced',
    attempts: 1,
    size: '1,8 Ko',
  },
]

export const initialSyncBatches: SyncBatch[] = [
  {
    id: 'batch-912',
    startedAt: 'Aujourd’hui, 09:04',
    duration: '8 s',
    uploaded: 12,
    downloaded: 7,
    conflicts: 0,
    status: 'success',
    trigger: 'Automatique',
    deviceName: 'Secrétariat principal',
  },
  {
    id: 'batch-911',
    startedAt: 'Aujourd’hui, 08:31',
    duration: '14 s',
    uploaded: 8,
    downloaded: 16,
    conflicts: 1,
    status: 'partial',
    trigger: 'Automatique',
    deviceName: 'Bureau caisse 01',
  },
  {
    id: 'batch-910',
    startedAt: 'Hier, 17:48',
    duration: '6 s',
    uploaded: 21,
    downloaded: 4,
    conflicts: 0,
    status: 'success',
    trigger: 'Manuelle',
    deviceName: 'Secrétariat principal',
  },
  {
    id: 'batch-909',
    startedAt: 'Hier, 16:12',
    duration: '31 s',
    uploaded: 0,
    downloaded: 0,
    conflicts: 0,
    status: 'failed',
    trigger: 'Automatique',
    deviceName: 'Bureau caisse 01',
  },
]

export const initialSyncConflicts: SyncConflict[] = [
  {
    id: 'conflict-001',
    title: 'Élève similaire détecté',
    description: 'Deux fiches proches ont été créées sur des appareils différents.',
    module: 'Élèves',
    entityId: 'STD-LOCAL-9074',
    detectedAt: 'Aujourd’hui, 08:31',
    deviceName: 'Secrétariat principal',
    severity: 'warning',
    status: 'open',
    localLabel: 'Fiche locale',
    localValue: 'Grâce Ilunga · née le 12/04/2017 · +243 997 220 184',
    cloudLabel: 'Fiche cloud',
    cloudValue: 'Grace Ilunga · née le 12/04/2017 · +243 997 220 184',
    recommendation: 'Fusionner les fiches : la date de naissance et le téléphone correspondent.',
    auditNote: 'La résolution conservera les deux identifiants dans le journal d’audit.',
  },
  {
    id: 'conflict-002',
    title: 'Frais modifié après encaissement local',
    description: 'Le montant du minerval a changé dans le cloud avant l’envoi du paiement.',
    module: 'Paiements',
    entityId: 'PAY-LOCAL-8394',
    detectedAt: 'Hier, 14:22',
    deviceName: 'Bureau caisse 01',
    severity: 'danger',
    status: 'open',
    localLabel: 'Paiement local',
    localValue: '120 USD affectés au minerval de juillet',
    cloudLabel: 'Barème cloud',
    cloudValue: 'Minerval de juillet révisé à 135 USD',
    recommendation: 'Conserver le paiement reçu et affecter les 15 USD restants au solde élève.',
    auditNote: 'Un paiement confirmé ne peut jamais être supprimé pendant la résolution.',
  },
]

export const syncDevices: SyncDevice[] = [
  {
    id: 'dev-secretariat',
    name: 'Secrétariat principal',
    kind: 'desktop',
    location: 'Bâtiment administratif',
    version: 'Sky Desktop 0.1.0',
    lastSeen: 'En ligne maintenant',
    lastCursor: 'CUR-20260713-0912',
    pendingEvents: 2,
    status: 'online',
    current: true,
    trusted: true,
  },
  {
    id: 'dev-cashier',
    name: 'Bureau caisse 01',
    kind: 'desktop',
    location: 'Caisse centrale',
    version: 'Sky Desktop 0.1.0',
    lastSeen: 'Il y a 2 min',
    lastCursor: 'CUR-20260713-0908',
    pendingEvents: 2,
    status: 'online',
    trusted: true,
  },
  {
    id: 'server-local',
    name: 'Serveur local La Lumière',
    kind: 'server',
    location: 'Salle informatique',
    version: 'Sync Relay 0.1.0',
    lastSeen: 'En ligne maintenant',
    lastCursor: 'CUR-20260713-0912',
    pendingEvents: 0,
    status: 'online',
    trusted: true,
  },
  {
    id: 'browser-direction',
    name: 'Navigateur · Direction',
    kind: 'browser',
    location: 'Direction',
    version: 'Web · Chrome 138',
    lastSeen: 'Hier, 18:14',
    lastCursor: 'CUR-20260712-1749',
    pendingEvents: 0,
    status: 'offline',
    trusted: true,
  },
  {
    id: 'dev-old',
    name: 'Ancien poste comptable',
    kind: 'desktop',
    location: 'Comptabilité',
    version: 'Sky Desktop 0.0.8',
    lastSeen: '22 juin 2026',
    lastCursor: 'CUR-20260622-1602',
    pendingEvents: 0,
    status: 'revoked',
    trusted: false,
  },
]
