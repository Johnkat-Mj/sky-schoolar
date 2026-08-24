import type { SchoolSummary, SyncSummary } from '@schoolar/ui/shell/sidebar-types'

export const schools: SchoolSummary[] = [
  {
    id: 'cs-lumiere',
    name: 'Complexe Scolaire La Lumière',
    code: 'CSL',
    location: 'Lubumbashi, Haut-Katanga',
  },
  {
    id: 'institut-uzima',
    name: 'Institut Uzima',
    code: 'IUZ',
    location: 'Likasi, Haut-Katanga',
  },
]

export const activeSchool = schools[0]

export const syncSummary: SyncSummary = {
  state: 'pending',
  pendingCount: 3,
  lastSyncedAt: "Aujourd'hui à 09:42",
}
