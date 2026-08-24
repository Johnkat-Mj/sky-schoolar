export const dashboardKpis = [
  {
    id: 'students',
    label: 'Élèves actifs',
    value: '1 284',
    helper: '+46 depuis la rentrée',
    trend: '+3,7 %',
    icon: 'ph--student',
    tone: 'primary',
  },
  {
    id: 'enrollments',
    label: 'Inscriptions en attente',
    value: '38',
    helper: '7 dossiers prioritaires',
    trend: 'À traiter',
    icon: 'ph--files',
    tone: 'warning',
  },
  {
    id: 'collected',
    label: "Encaissé aujourd'hui",
    value: '8 460 $',
    helper: '27 paiements enregistrés',
    trend: '+12,4 %',
    icon: 'ph--receipt',
    tone: 'success',
  },
  {
    id: 'overdue',
    label: 'Solde restant',
    value: '42 780 $',
    helper: '143 élèves concernés',
    trend: '14,8 %',
    icon: 'ph--warning-circle',
    tone: 'danger',
  },
] as const

export const weeklyCollections = [
  { day: 'Lun', value: 62, amount: '6 240 $' },
  { day: 'Mar', value: 78, amount: '7 880 $' },
  { day: 'Mer', value: 52, amount: '5 260 $' },
  { day: 'Jeu', value: 88, amount: '8 920 $' },
  { day: 'Ven', value: 70, amount: '7 140 $' },
  { day: 'Sam', value: 34, amount: '3 460 $' },
  { day: 'Auj.', value: 84, amount: '8 460 $' },
]

export const recentPayments = [
  {
    id: 'REC-2026-0058',
    student: 'Divine Mukendi',
    className: '4e Primaire A',
    amount: '120 $',
    method: 'Espèces',
    time: '10:42',
    status: 'Payé',
  },
  {
    id: 'REC-2026-0057',
    student: 'Samuel Ilunga',
    className: '2e Secondaire',
    amount: '85 $',
    method: 'Mobile Money',
    time: '10:18',
    status: 'Partiel',
  },
  {
    id: 'REC-2026-0056',
    student: 'Grâce Kabongo',
    className: '1re Informatique',
    amount: '250 000 FC',
    method: 'Banque',
    time: '09:54',
    status: 'Payé',
  },
  {
    id: 'REC-2026-0055',
    student: 'Nathan Mbuyi',
    className: '6e Primaire B',
    amount: '45 $',
    method: 'Espèces',
    time: '09:31',
    status: 'Payé',
  },
]

export const recentEnrollments = [
  {
    id: 'INS-0264',
    student: 'Merveille Kasongo',
    requestType: 'Inscription',
    className: '1re Primaire A',
    submittedAt: 'Il y a 18 min',
    status: 'En attente',
  },
  {
    id: 'REI-0187',
    student: 'Junior Mutombo',
    requestType: 'Réinscription',
    className: '3e Secondaire',
    submittedAt: 'Il y a 42 min',
    status: 'À vérifier',
  },
  {
    id: 'SPE-0041',
    student: 'Sarah Kalala',
    requestType: 'Spéciale',
    className: '2e Humanités',
    submittedAt: 'Il y a 1 h',
    status: 'Documents',
  },
]

export const collectionBreakdown = [
  { label: 'Minerval', amount: '34 620 $', percent: 72, color: 'bg-primary' },
  { label: 'Frais d’inscription', amount: '8 480 $', percent: 48, color: 'bg-info' },
  { label: 'Transport scolaire', amount: '4 920 $', percent: 31, color: 'bg-warning' },
]

export type OperationalAlertTone = 'warning' | 'danger' | 'info' | 'success'

export interface OperationalAlert {
  id: string
  title: string
  description: string
  icon: string
  tone: OperationalAlertTone
  actionLabel: string
  href: string
}

const criticalOverdueCount = overdueCases.filter(
  item => item.risk === 'critical' || item.daysOverdue >= 45,
).length
const pendingDerogations = derogations.filter(item => item.status === 'pending')
const expiringDerogations = derogations.filter(
  item => item.status === 'approved' && item.expiresAt?.includes('juillet 2026'),
)
const pendingCashSessions = cashSessions.filter(item => item.status === 'pending_confirmation')

export const operationalAlerts: OperationalAlert[] = [
  ...(activeCashSession
    ? [
        {
          id: 'cash-session-open',
          title: `Session de caisse ouverte: ${activeCashSession.cashierName}`,
          description: `${activeCashSession.movementsCount} mouvements liés. La clôture devra comparer le solde théorique et le comptage physique.`,
          icon: 'ph--cash-register',
          tone: 'success' as const,
          actionLabel: 'Voir les sessions',
          href: '/cashbook/sessions',
        },
      ]
    : [
        {
          id: 'cash-session-missing',
          title: 'Aucune session de caisse confirmée',
          description: 'Les paiements, sorties, transferts et contrepassations doivent rester bloqués.',
          icon: 'ph--lock-key',
          tone: 'danger' as const,
          actionLabel: 'Ouvrir une session',
          href: '/cashbook/sessions/new',
        },
      ]),
  ...pendingCashSessions.map(session => ({
    id: `cash-session-${session.id}`,
    title: `Session à confirmer par ${session.cashierName}`,
    description: `Fonds de départ préparé par ${session.creatorName}; aucune opération ne doit être faite avant confirmation.`,
    icon: 'ph--timer',
    tone: 'warning' as const,
    actionLabel: 'Confirmer',
    href: '/cashbook/sessions',
  })),
  {
    id: 'critical-overdue',
    title: `${criticalOverdueCount} dossiers impayés critiques`,
    description: 'Relance prioritaire: retards longs, promesses non tenues ou parent non lié.',
    icon: 'ph--warning-octagon',
    tone: 'danger',
    actionLabel: 'Voir les impayés',
    href: '/overdue',
  },
  {
    id: 'pending-derogations',
    title: `${pendingDerogations.length} dérogations en attente`,
    description: 'Décider rapidement évite de bloquer ou d’autoriser à tort les périodes suivantes.',
    icon: 'ph--calendar-plus',
    tone: 'warning',
    actionLabel: 'Traiter',
    href: '/derogations',
  },
  {
    id: 'expiring-derogations',
    title: `${expiringDerogations.length} dérogations approuvées à surveiller`,
    description: 'Les conditions et dates limites doivent rester visibles au moment de l’encaissement.',
    icon: 'ph--hourglass-medium',
    tone: 'info',
    actionLabel: 'Contrôler',
    href: '/derogations?status=approved',
  },
]
import { activeCashSession, cashSessions } from './cash-sessions'
import { derogations, overdueCases } from './collections'
