// Small helper utility shared by shell components: returns the active module config
export interface User {
  name: string
  email: string
  avatar?: string
  role?: string
}

export interface SchoolSummary {
  id: string
  name: string
  code: string
  location?: string
  logoUrl?: string
}

export type SyncState = 'synced' | 'pending' | 'offline' | 'error'

export interface SyncSummary {
  state: SyncState
  pendingCount?: number
  lastSyncedAt?: string
}

export interface SidebarRoute {
  id: string
  text: string
  href: string
  icon: string
  count?: number
  activeIfInUrl?: boolean
  activeExclude?: string[]
}

export interface SidebarRouteGroup {
  title?: string
  routes: SidebarRoute[]
}

export interface SidebarModule {
  id: string
  text: string
  name: string
  mainRoute: string
  icon: string
  hidden?: boolean
  routes: SidebarRouteGroup[]
}
