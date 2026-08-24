import type { Locale } from './dictionaries'

const fr = {
  'profileSessions.title': 'Sessions actives',
  'profileSessions.description':
    'Consultez les appareils connectés et révoquez les accès inutiles.',
  'profileSessions.refresh': 'Actualiser',
  'profileSessions.revokeOthers': 'Déconnecter les autres appareils',
  'profileSessions.current': 'Actuelle',
  'profileSessions.revoke': 'Déconnecter',
  'profileSessions.loading': 'Chargement des sessions…',
  'profileSessions.error': 'Impossible de charger les sessions actives.',
  'profileSessions.retry': 'Réessayer',
  'profileSessions.empty': 'Aucune session active.',
  'profileSessions.unknownDevice': 'Appareil inconnu',
  'profileSessions.unknownBrowser': 'Navigateur inconnu',
  'profileSessions.unknownIp': 'Adresse IP inconnue',
  'profileSessions.lastSeen': 'Dernière activité : {date}',
  'profileSessions.expires': 'Expiration : {date}',
  'profileSessions.revoked': 'La session a été déconnectée.',
  'profileSessions.othersRevoked': 'Toutes les autres sessions ont été déconnectées.',
  'profileSessions.mutationError': 'La déconnexion a échoué. Réessayez.',
} as const

const en: Record<keyof typeof fr, string> = {
  'profileSessions.title': 'Active sessions',
  'profileSessions.description': 'Review connected devices and revoke access you no longer need.',
  'profileSessions.refresh': 'Refresh',
  'profileSessions.revokeOthers': 'Sign out other devices',
  'profileSessions.current': 'Current',
  'profileSessions.revoke': 'Sign out',
  'profileSessions.loading': 'Loading sessions…',
  'profileSessions.error': 'Unable to load active sessions.',
  'profileSessions.retry': 'Try again',
  'profileSessions.empty': 'No active session.',
  'profileSessions.unknownDevice': 'Unknown device',
  'profileSessions.unknownBrowser': 'Unknown browser',
  'profileSessions.unknownIp': 'Unknown IP address',
  'profileSessions.lastSeen': 'Last activity: {date}',
  'profileSessions.expires': 'Expires: {date}',
  'profileSessions.revoked': 'The session has been signed out.',
  'profileSessions.othersRevoked': 'All other sessions have been signed out.',
  'profileSessions.mutationError': 'Sign out failed. Please try again.',
}

const sw: Record<keyof typeof fr, string> = {
  'profileSessions.title': 'Vipindi vinavyotumika',
  'profileSessions.description': 'Kagua vifaa vilivyounganishwa na uondoe ufikiaji usiohitajika.',
  'profileSessions.refresh': 'Onyesha upya',
  'profileSessions.revokeOthers': 'Ondoa vifaa vingine',
  'profileSessions.current': 'Cha sasa',
  'profileSessions.revoke': 'Ondoa',
  'profileSessions.loading': 'Inapakia vipindi…',
  'profileSessions.error': 'Imeshindikana kupakia vipindi vinavyotumika.',
  'profileSessions.retry': 'Jaribu tena',
  'profileSessions.empty': 'Hakuna kipindi kinachotumika.',
  'profileSessions.unknownDevice': 'Kifaa hakijulikani',
  'profileSessions.unknownBrowser': 'Kivinjari hakijulikani',
  'profileSessions.unknownIp': 'Anwani ya IP haijulikani',
  'profileSessions.lastSeen': 'Shughuli ya mwisho: {date}',
  'profileSessions.expires': 'Mwisho wa matumizi: {date}',
  'profileSessions.revoked': 'Kipindi kimeondolewa.',
  'profileSessions.othersRevoked': 'Vipindi vingine vyote vimeondolewa.',
  'profileSessions.mutationError': 'Kuondoa kipindi kumeshindikana. Jaribu tena.',
}

const ln: Record<keyof typeof fr, string> = {
  'profileSessions.title': 'Ba session oyo ezali kosala',
  'profileSessions.description':
    'Tala ba appareil oyo ekangami mpe longola ndingisa oyo esengeli te.',
  'profileSessions.refresh': 'Kozongisa sika',
  'profileSessions.revokeOthers': 'Kolongola ba appareil mosusu',
  'profileSessions.current': 'Ya sikoyo',
  'profileSessions.revoke': 'Kolongola',
  'profileSessions.loading': 'Ba session ezali kokota…',
  'profileSessions.error': 'Tokoki te kokotisa ba session oyo ezali kosala.',
  'profileSessions.retry': 'Meka lisusu',
  'profileSessions.empty': 'Session moko te ezali kosala.',
  'profileSessions.unknownDevice': 'Appareil eyebani te',
  'profileSessions.unknownBrowser': 'Navigateur eyebani te',
  'profileSessions.unknownIp': 'Adresse IP eyebani te',
  'profileSessions.lastSeen': 'Mosala ya suka: {date}',
  'profileSessions.expires': 'Ekosila: {date}',
  'profileSessions.revoked': 'Session elongolami.',
  'profileSessions.othersRevoked': 'Ba session mosusu nyonso elongolami.',
  'profileSessions.mutationError': 'Kolongola session elongi te. Meka lisusu.',
}

export type F11TranslationKey = keyof typeof fr
export const f11Messages: Record<Locale, Record<F11TranslationKey, string>> = { fr, en, sw, ln }
