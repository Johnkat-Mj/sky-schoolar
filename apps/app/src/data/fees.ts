export type FeeFrequency = 'once' | 'monthly' | 'quarterly' | 'yearly'
export type FeeCategory = 'enrollment' | 'tuition' | 'academic' | 'service' | 'material'
export type FeeSyncStatus = 'synced' | 'pending' | 'error'

export interface FeeAssignment {
  id: string
  scope: 'school' | 'class'
  className?: string
  amount: number
  currency: 'USD' | 'CDF'
  dueLabel: string
  startDate: string
  endDate?: string
  studentsCount: number
  collectedAmount: number
  expectedAmount: number
}

export interface FeeScheduleEntry {
  id: string
  label: string
  dueDate: string
  amount: number
  status: 'upcoming' | 'due' | 'closed'
}

export interface FeeDiscount {
  id: string
  name: string
  value: string
  beneficiaries: number
  active: boolean
}

export interface SchoolFee {
  id: string
  code: string
  name: string
  description: string
  category: FeeCategory
  frequency: FeeFrequency
  defaultAmount: number
  currency: 'USD' | 'CDF'
  active: boolean
  mandatory: boolean
  syncStatus: FeeSyncStatus
  createdAt: string
  updatedAt: string
  assignments: FeeAssignment[]
  schedule: FeeScheduleEntry[]
  discounts: FeeDiscount[]
}

export const feeClasses = [
  '1re Primaire A',
  '2e Primaire C',
  '4e Primaire A',
  '6e Primaire B',
  '1re Secondaire A',
  '3e Secondaire A',
  '1re Informatique',
]

export const schoolFees: SchoolFee[] = [
  {
    id: 'fee-001',
    code: 'MIN-PRIM',
    name: 'Minerval primaire',
    description: 'Frais mensuels de scolarité pour toutes les classes de la section primaire.',
    category: 'tuition',
    frequency: 'monthly',
    defaultAmount: 45,
    currency: 'USD',
    active: true,
    mandatory: true,
    syncStatus: 'synced',
    createdAt: '20 mai 2025',
    updatedAt: '2 juillet 2026',
    assignments: [
      {
        id: 'ass-001',
        scope: 'class',
        className: '1re Primaire A',
        amount: 40,
        currency: 'USD',
        dueLabel: 'Le 10 de chaque mois',
        startDate: '1 septembre 2025',
        endDate: '30 juin 2026',
        studentsCount: 44,
        collectedAmount: 15400,
        expectedAmount: 17600,
      },
      {
        id: 'ass-002',
        scope: 'class',
        className: '2e Primaire C',
        amount: 45,
        currency: 'USD',
        dueLabel: 'Le 10 de chaque mois',
        startDate: '1 septembre 2025',
        endDate: '30 juin 2026',
        studentsCount: 41,
        collectedAmount: 16020,
        expectedAmount: 18450,
      },
      {
        id: 'ass-003',
        scope: 'class',
        className: '4e Primaire A',
        amount: 45,
        currency: 'USD',
        dueLabel: 'Le 10 de chaque mois',
        startDate: '1 septembre 2025',
        endDate: '30 juin 2026',
        studentsCount: 39,
        collectedAmount: 14850,
        expectedAmount: 17550,
      },
      {
        id: 'ass-004',
        scope: 'class',
        className: '6e Primaire B',
        amount: 50,
        currency: 'USD',
        dueLabel: 'Le 10 de chaque mois',
        startDate: '1 septembre 2025',
        endDate: '30 juin 2026',
        studentsCount: 38,
        collectedAmount: 16700,
        expectedAmount: 19000,
      },
    ],
    schedule: [
      {
        id: 'sch-001',
        label: 'Septembre',
        dueDate: '10 septembre 2025',
        amount: 45,
        status: 'closed',
      },
      { id: 'sch-002', label: 'Octobre', dueDate: '10 octobre 2025', amount: 45, status: 'closed' },
      { id: 'sch-003', label: 'Juin', dueDate: '10 juin 2026', amount: 45, status: 'due' },
    ],
    discounts: [
      {
        id: 'disc-001',
        name: 'Famille nombreuse',
        value: '-10 %',
        beneficiaries: 18,
        active: true,
      },
      {
        id: 'disc-002',
        name: 'Personnel de l’école',
        value: '-25 %',
        beneficiaries: 6,
        active: true,
      },
    ],
  },
  {
    id: 'fee-002',
    code: 'INS-2026',
    name: 'Frais d’inscription',
    description: 'Frais unique exigé lors de l’activation d’une nouvelle inscription.',
    category: 'enrollment',
    frequency: 'once',
    defaultAmount: 75,
    currency: 'USD',
    active: true,
    mandatory: true,
    syncStatus: 'synced',
    createdAt: '15 avril 2025',
    updatedAt: '10 juin 2026',
    assignments: [
      {
        id: 'ass-005',
        scope: 'school',
        amount: 75,
        currency: 'USD',
        dueLabel: 'À l’inscription',
        startDate: '1 juin 2026',
        endDate: '31 août 2026',
        studentsCount: 214,
        collectedAmount: 12750,
        expectedAmount: 16050,
      },
    ],
    schedule: [
      {
        id: 'sch-004',
        label: 'À l’inscription',
        dueDate: 'Avant activation',
        amount: 75,
        status: 'due',
      },
    ],
    discounts: [
      {
        id: 'disc-003',
        name: 'Réinscription anticipée',
        value: '-15 $',
        beneficiaries: 32,
        active: true,
      },
    ],
  },
  {
    id: 'fee-003',
    code: 'MIN-SEC',
    name: 'Minerval secondaire',
    description: 'Frais mensuels de scolarité pour la section secondaire et les options.',
    category: 'tuition',
    frequency: 'monthly',
    defaultAmount: 65,
    currency: 'USD',
    active: true,
    mandatory: true,
    syncStatus: 'pending',
    createdAt: '20 mai 2025',
    updatedAt: '12 juillet 2026',
    assignments: [
      {
        id: 'ass-006',
        scope: 'class',
        className: '1re Secondaire A',
        amount: 60,
        currency: 'USD',
        dueLabel: 'Le 10 de chaque mois',
        startDate: '1 septembre 2025',
        studentsCount: 42,
        collectedAmount: 22260,
        expectedAmount: 25200,
      },
      {
        id: 'ass-007',
        scope: 'class',
        className: '3e Secondaire A',
        amount: 65,
        currency: 'USD',
        dueLabel: 'Le 10 de chaque mois',
        startDate: '1 septembre 2025',
        studentsCount: 36,
        collectedAmount: 20540,
        expectedAmount: 23400,
      },
      {
        id: 'ass-008',
        scope: 'class',
        className: '1re Informatique',
        amount: 80,
        currency: 'USD',
        dueLabel: 'Le 10 de chaque mois',
        startDate: '1 septembre 2025',
        studentsCount: 31,
        collectedAmount: 21920,
        expectedAmount: 24800,
      },
    ],
    schedule: [
      { id: 'sch-005', label: 'Juin', dueDate: '10 juin 2026', amount: 65, status: 'due' },
    ],
    discounts: [
      { id: 'disc-004', name: 'Bourse mérite', value: '-50 %', beneficiaries: 4, active: true },
    ],
  },
  {
    id: 'fee-004',
    code: 'EXA-TR3',
    name: 'Frais d’examens',
    description: 'Organisation et impression des évaluations trimestrielles.',
    category: 'academic',
    frequency: 'quarterly',
    defaultAmount: 25,
    currency: 'USD',
    active: true,
    mandatory: true,
    syncStatus: 'synced',
    createdAt: '12 août 2025',
    updatedAt: '28 mai 2026',
    assignments: [
      {
        id: 'ass-009',
        scope: 'school',
        amount: 25,
        currency: 'USD',
        dueLabel: '15 jours avant les examens',
        startDate: '1 septembre 2025',
        studentsCount: 1156,
        collectedAmount: 24925,
        expectedAmount: 28900,
      },
    ],
    schedule: [
      {
        id: 'sch-006',
        label: '1er trimestre',
        dueDate: '1 décembre 2025',
        amount: 25,
        status: 'closed',
      },
      {
        id: 'sch-007',
        label: '2e trimestre',
        dueDate: '1 mars 2026',
        amount: 25,
        status: 'closed',
      },
      { id: 'sch-008', label: '3e trimestre', dueDate: '1 juin 2026', amount: 25, status: 'due' },
    ],
    discounts: [],
  },
  {
    id: 'fee-005',
    code: 'TRANS-BUS',
    name: 'Transport scolaire',
    description: 'Abonnement mensuel optionnel au transport scolaire.',
    category: 'service',
    frequency: 'monthly',
    defaultAmount: 35,
    currency: 'USD',
    active: true,
    mandatory: false,
    syncStatus: 'synced',
    createdAt: '25 août 2025',
    updatedAt: '15 juin 2026',
    assignments: [
      {
        id: 'ass-010',
        scope: 'school',
        amount: 35,
        currency: 'USD',
        dueLabel: 'Le 5 de chaque mois',
        startDate: '1 septembre 2025',
        studentsCount: 126,
        collectedAmount: 39760,
        expectedAmount: 44100,
      },
    ],
    schedule: [{ id: 'sch-009', label: 'Juin', dueDate: '5 juin 2026', amount: 35, status: 'due' }],
    discounts: [
      { id: 'disc-005', name: 'Deuxième enfant', value: '-20 %', beneficiaries: 14, active: true },
    ],
  },
  {
    id: 'fee-006',
    code: 'UNIF-2026',
    name: 'Uniforme scolaire',
    description: 'Kit uniforme complet fourni par l’école.',
    category: 'material',
    frequency: 'yearly',
    defaultAmount: 120000,
    currency: 'CDF',
    active: true,
    mandatory: false,
    syncStatus: 'synced',
    createdAt: '4 septembre 2025',
    updatedAt: '4 septembre 2025',
    assignments: [
      {
        id: 'ass-011',
        scope: 'school',
        amount: 120000,
        currency: 'CDF',
        dueLabel: 'À la commande',
        startDate: '1 septembre 2025',
        studentsCount: 487,
        collectedAmount: 49440000,
        expectedAmount: 58440000,
      },
    ],
    schedule: [
      {
        id: 'sch-010',
        label: 'Commande annuelle',
        dueDate: 'À la commande',
        amount: 120000,
        status: 'upcoming',
      },
    ],
    discounts: [],
  },
  {
    id: 'fee-007',
    code: 'LAB-INFO',
    name: 'Laboratoire informatique',
    description: 'Accès aux travaux pratiques et maintenance du laboratoire.',
    category: 'academic',
    frequency: 'quarterly',
    defaultAmount: 30,
    currency: 'USD',
    active: true,
    mandatory: true,
    syncStatus: 'error',
    createdAt: '18 septembre 2025',
    updatedAt: '13 juillet 2026',
    assignments: [
      {
        id: 'ass-012',
        scope: 'class',
        className: '1re Informatique',
        amount: 30,
        currency: 'USD',
        dueLabel: 'Début de trimestre',
        startDate: '1 septembre 2025',
        studentsCount: 31,
        collectedAmount: 2410,
        expectedAmount: 2790,
      },
    ],
    schedule: [
      { id: 'sch-011', label: '3e trimestre', dueDate: '15 avril 2026', amount: 30, status: 'due' },
    ],
    discounts: [],
  },
  {
    id: 'fee-008',
    code: 'CARN-2025',
    name: 'Carnet scolaire',
    description: 'Ancien frais de carnet remplacé par le dossier numérique.',
    category: 'material',
    frequency: 'yearly',
    defaultAmount: 5,
    currency: 'USD',
    active: false,
    mandatory: false,
    syncStatus: 'synced',
    createdAt: '10 août 2024',
    updatedAt: '1 septembre 2025',
    assignments: [],
    schedule: [],
    discounts: [],
  },
]

export const feeFrequencyLabels: Record<FeeFrequency, string> = {
  once: 'Une fois',
  monthly: 'Mensuel',
  quarterly: 'Trimestriel',
  yearly: 'Annuel',
}

export const feeCategoryLabels: Record<FeeCategory, string> = {
  enrollment: 'Inscription',
  tuition: 'Scolarité',
  academic: 'Académique',
  service: 'Service',
  material: 'Matériel',
}

export function getFeeTotals(fee: SchoolFee) {
  return fee.assignments.reduce(
    (totals, assignment) => ({
      students: totals.students + assignment.studentsCount,
      collected: totals.collected + assignment.collectedAmount,
      expected: totals.expected + assignment.expectedAmount,
    }),
    { students: 0, collected: 0, expected: 0 },
  )
}
