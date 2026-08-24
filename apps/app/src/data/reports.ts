export interface MonthlyFinancePoint {
  month: string
  billed: number
  collected: number
  expenses: number
}

export interface PaymentMethodPoint {
  method: string
  amount: number
  count: number
  percentage: number
  color: string
}

export interface ClassRecoveryRow {
  id: string
  className: string
  section: 'Maternelle' | 'Primaire' | 'Secondaire'
  students: number
  billed: number
  collected: number
  overdue: number
  recoveryRate: number
  trend: number
}

export interface FeePerformanceRow {
  id: string
  feeName: string
  category: string
  billed: number
  collected: number
  balance: number
  recoveryRate: number
}

export interface ReportExport {
  id: string
  name: string
  format: 'PDF' | 'Excel' | 'CSV'
  period: string
  createdAt: string
  createdBy: string
  status: 'ready' | 'processing' | 'failed'
  size?: string
}

export const monthlyFinance: MonthlyFinancePoint[] = [
  { month: 'Sep', billed: 32600, collected: 28400, expenses: 6200 },
  { month: 'Oct', billed: 31400, collected: 29100, expenses: 7400 },
  { month: 'Nov', billed: 31800, collected: 27600, expenses: 5900 },
  { month: 'Déc', billed: 35200, collected: 32100, expenses: 8400 },
  { month: 'Jan', billed: 30900, collected: 26800, expenses: 6800 },
  { month: 'Fév', billed: 31800, collected: 28700, expenses: 7100 },
  { month: 'Mar', billed: 36100, collected: 33400, expenses: 9200 },
  { month: 'Avr', billed: 29400, collected: 25100, expenses: 6500 },
  { month: 'Mai', billed: 32200, collected: 28200, expenses: 7800 },
  { month: 'Juin', billed: 37400, collected: 31800, expenses: 8900 },
  { month: 'Juil', billed: 18400, collected: 12640, expenses: 3200 },
]

export const paymentMethods: PaymentMethodPoint[] = [
  { method: 'Espèces', amount: 128420, count: 412, percentage: 42, color: 'bg-primary' },
  { method: 'Banque', amount: 96750, count: 287, percentage: 31, color: 'bg-info' },
  { method: 'Mobile Money', amount: 82170, count: 337, percentage: 27, color: 'bg-warning' },
]

export const classRecovery: ClassRecoveryRow[] = [
  {
    id: 'cls-001',
    className: '2e Maternelle',
    section: 'Maternelle',
    students: 43,
    billed: 12900,
    collected: 11820,
    overdue: 1080,
    recoveryRate: 92,
    trend: 3.4,
  },
  {
    id: 'cls-002',
    className: '3e Maternelle',
    section: 'Maternelle',
    students: 41,
    billed: 12300,
    collected: 11440,
    overdue: 860,
    recoveryRate: 93,
    trend: 1.8,
  },
  {
    id: 'cls-003',
    className: '1re Primaire A',
    section: 'Primaire',
    students: 44,
    billed: 17600,
    collected: 15400,
    overdue: 2200,
    recoveryRate: 88,
    trend: 2.1,
  },
  {
    id: 'cls-004',
    className: '2e Primaire C',
    section: 'Primaire',
    students: 41,
    billed: 18450,
    collected: 16020,
    overdue: 2430,
    recoveryRate: 87,
    trend: -1.2,
  },
  {
    id: 'cls-005',
    className: '4e Primaire A',
    section: 'Primaire',
    students: 39,
    billed: 17550,
    collected: 14850,
    overdue: 2700,
    recoveryRate: 85,
    trend: -2.4,
  },
  {
    id: 'cls-006',
    className: '6e Primaire B',
    section: 'Primaire',
    students: 38,
    billed: 19000,
    collected: 16700,
    overdue: 2300,
    recoveryRate: 88,
    trend: 4.2,
  },
  {
    id: 'cls-007',
    className: '1re Secondaire A',
    section: 'Secondaire',
    students: 42,
    billed: 25200,
    collected: 22260,
    overdue: 2940,
    recoveryRate: 88,
    trend: 1.5,
  },
  {
    id: 'cls-008',
    className: '3e Secondaire A',
    section: 'Secondaire',
    students: 36,
    billed: 23400,
    collected: 20540,
    overdue: 2860,
    recoveryRate: 88,
    trend: -0.8,
  },
  {
    id: 'cls-009',
    className: '1re Informatique',
    section: 'Secondaire',
    students: 31,
    billed: 24800,
    collected: 21920,
    overdue: 2880,
    recoveryRate: 88,
    trend: 5.1,
  },
]

export const feePerformance: FeePerformanceRow[] = [
  {
    id: 'fpr-001',
    feeName: 'Minerval primaire',
    category: 'Scolarité',
    billed: 72600,
    collected: 62970,
    balance: 9630,
    recoveryRate: 87,
  },
  {
    id: 'fpr-002',
    feeName: 'Minerval secondaire',
    category: 'Scolarité',
    billed: 73400,
    collected: 64720,
    balance: 8680,
    recoveryRate: 88,
  },
  {
    id: 'fpr-003',
    feeName: 'Frais d’inscription',
    category: 'Inscription',
    billed: 16050,
    collected: 12750,
    balance: 3300,
    recoveryRate: 79,
  },
  {
    id: 'fpr-004',
    feeName: 'Frais d’examens',
    category: 'Académique',
    billed: 28900,
    collected: 24925,
    balance: 3975,
    recoveryRate: 86,
  },
  {
    id: 'fpr-005',
    feeName: 'Transport scolaire',
    category: 'Service',
    billed: 44100,
    collected: 39760,
    balance: 4340,
    recoveryRate: 90,
  },
  {
    id: 'fpr-006',
    feeName: 'Laboratoire informatique',
    category: 'Académique',
    billed: 2790,
    collected: 2410,
    balance: 380,
    recoveryRate: 86,
  },
]

export const initialReportExports: ReportExport[] = [
  {
    id: 'exp-001',
    name: 'Rapport annuel des paiements',
    format: 'Excel',
    period: '2025—2026',
    createdAt: '13 juillet 2026 · 08:12',
    createdBy: 'Grâce Kabeya',
    status: 'ready',
    size: '428 Ko',
  },
  {
    id: 'exp-002',
    name: 'Liste des impayés par classe',
    format: 'PDF',
    period: 'Juin 2026',
    createdAt: '12 juillet 2026 · 16:45',
    createdBy: 'Patrick Mulumba',
    status: 'ready',
    size: '1,2 Mo',
  },
  {
    id: 'exp-003',
    name: 'Mouvements de caisse',
    format: 'CSV',
    period: '1—12 juillet 2026',
    createdAt: '12 juillet 2026 · 14:20',
    createdBy: 'Grâce Kabeya',
    status: 'ready',
    size: '86 Ko',
  },
  {
    id: 'exp-004',
    name: 'Recouvrement par section',
    format: 'PDF',
    period: '3e trimestre',
    createdAt: '11 juillet 2026 · 09:05',
    createdBy: 'Directeur Kalala',
    status: 'ready',
    size: '740 Ko',
  },
  {
    id: 'exp-005',
    name: 'Détail des réductions',
    format: 'Excel',
    period: '2025—2026',
    createdAt: '10 juillet 2026 · 11:32',
    createdBy: 'Grâce Kabeya',
    status: 'failed',
  },
]

export const sectionRecovery = [
  {
    section: 'Maternelle',
    students: 128,
    billed: 37800,
    collected: 35040,
    rate: 93,
    overdueCases: 14,
  },
  {
    section: 'Primaire',
    students: 620,
    billed: 164200,
    collected: 143810,
    rate: 88,
    overdueCases: 72,
  },
  {
    section: 'Secondaire',
    students: 536,
    billed: 171400,
    collected: 148250,
    rate: 86,
    overdueCases: 57,
  },
]
