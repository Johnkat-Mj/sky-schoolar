export interface UserProfile {
  id: string
  name: string
  initials: string
  email: string
  phone: string
  role: string
  school: string
  joinedAt: string
  avatarColor: string
  timezone: string
  language: string
  twoFactorEnabled: boolean
  lastPasswordChange: string
  activeSessions: Array<{
    id: string
    device: string
    browser: string
    ip: string
    lastActive: string
    current: boolean
  }>
}

export const currentUserProfile: UserProfile = {
  id: 'usr-001',
  name: 'Grâce Kabeya',
  initials: 'GK',
  email: 'grace.kabeya@lalumiere.cd',
  phone: '+243 997 401 022',
  role: 'Administrateur',
  school: 'Complexe Scolaire La Lumière',
  joinedAt: '12 août 2024',
  avatarColor: '#465FFF',
  timezone: 'Africa/Lubumbashi',
  language: 'Français',
  twoFactorEnabled: true,
  lastPasswordChange: '15 juin 2026',
  activeSessions: [
    {
      id: 'sess-1',
      device: 'MacBook Pro',
      browser: 'Chrome 126',
      ip: '192.168.1.45',
      lastActive: 'En cours',
      current: true,
    },
    {
      id: 'sess-2',
      device: 'iPhone 15',
      browser: 'Safari Mobile',
      ip: '192.168.1.78',
      lastActive: 'Il y a 2 heures',
      current: false,
    },
  ],
}

export interface AppearanceSettings {
  theme: 'light' | 'dark' | 'system'
  accentColor: string
  sidebarCollapsed: boolean
  compactMode: boolean
  fontSize: 'small' | 'default' | 'large'
  tableDensity: 'compact' | 'default' | 'comfortable'
}

export const initialAppearance: AppearanceSettings = {
  theme: 'light',
  accentColor: '#465FFF',
  sidebarCollapsed: false,
  compactMode: false,
  fontSize: 'default',
  tableDensity: 'default',
}
