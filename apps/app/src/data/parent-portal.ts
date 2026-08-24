export type ParentRequestStatus = 'pending' | 'approved' | 'needs-info'

export interface ParentChild {
  id: string
  name: string
  initials: string
  matricule: string
  className: string
  section: string
  birthDate: string
  attendanceRate: number
  balance: number
  currency: 'USD'
  teacherName: string
  teacherPhone: string
  nextClassName: string
  enrollmentStatus: 'active' | 'reenrollment-open'
  nextDueDate: string
  nextDueAmount: number
  completedFees: number
  totalFees: number
}

export interface ParentPayment {
  id: string
  childId: string
  childName: string
  receiptNumber: string
  label: string
  amount: number
  currency: 'USD' | 'CDF'
  date: string
  method: string
  cashier: string
  status: 'confirmed'
}

export interface ParentAnnouncement {
  id: string
  title: string
  excerpt: string
  date: string
  category: 'school' | 'finance' | 'class'
  unread: boolean
  childId?: string
}

export interface ParentRequest {
  id: string
  childId: string
  childName: string
  type: 'Réinscription' | 'Dérogation'
  submittedAt: string
  status: ParentRequestStatus
  detail: string
}

export interface ParentPayableFee {
  id: string
  childId: string
  childName: string
  feeName: string
  period: string
  dueDate: string
  amount: number
  paidAmount: number
  currency: 'USD' | 'CDF'
  status: 'payable' | 'partial' | 'blocked' | 'covered'
  blockReason?: string
  derogationLabel?: string
}

export interface ScheduleCourse {
  id: string
  childId: string
  day: 'Lundi' | 'Mardi' | 'Mercredi' | 'Jeudi' | 'Vendredi'
  start: string
  end: string
  subject: string
  teacher: string
  room: string
  color: 'primary' | 'info' | 'success' | 'warning'
}

export interface ParentConversation {
  id: string
  title: string
  participant: string
  role: string
  childId?: string
  childName?: string
  lastMessage: string
  lastAt: string
  unread: number
  messages: Array<{
    id: string
    sender: 'parent' | 'school'
    author: string
    content: string
    time: string
  }>
}

export const parentProfile = {
  id: 'parent-chantal',
  name: 'Chantal Kabongo',
  initials: 'CK',
  phone: '+243 997 120 481',
  email: 'chantal.kabongo@email.cd',
  schoolName: 'Complexe Scolaire La Lumière',
}

export const parentChildren: ParentChild[] = [
  {
    id: 'std-001',
    name: 'Grâce Kabongo',
    initials: 'GK',
    matricule: 'EL-0001',
    className: '1re Primaire A',
    section: 'Primaire',
    birthDate: '14 mars 2018',
    attendanceRate: 96,
    balance: 75,
    currency: 'USD',
    teacherName: 'Mme Nadine Kabila',
    teacherPhone: '+243 811 440 290',
    nextClassName: '2e Primaire A',
    enrollmentStatus: 'reenrollment-open',
    nextDueDate: '31 juillet 2026',
    nextDueAmount: 45,
    completedFees: 5,
    totalFees: 7,
  },
  {
    id: 'std-014',
    name: 'Chris Kabongo',
    initials: 'CK',
    matricule: 'EL-0412',
    className: '3e Maternelle',
    section: 'Maternelle',
    birthDate: '2 septembre 2020',
    attendanceRate: 98,
    balance: 0,
    currency: 'USD',
    teacherName: 'Mme Esther Maloba',
    teacherPhone: '+243 972 140 638',
    nextClassName: '1re Primaire A',
    enrollmentStatus: 'active',
    nextDueDate: 'Aucune échéance',
    nextDueAmount: 0,
    completedFees: 6,
    totalFees: 6,
  },
]

export const parentPayments: ParentPayment[] = [
  {
    id: 'pay-p-001',
    childId: 'std-001',
    childName: 'Grâce Kabongo',
    receiptNumber: 'REC-2026-CSL-LUB1-000041',
    label: 'Minerval · juillet 2026',
    amount: 120,
    currency: 'USD',
    date: '13 juillet 2026',
    method: 'Espèces',
    cashier: 'Clarisse Banza',
    status: 'confirmed',
  },
  {
    id: 'pay-p-002',
    childId: 'std-014',
    childName: 'Chris Kabongo',
    receiptNumber: 'REC-2026-CSL-LUB1-000018',
    label: 'Frais mensuels · juin 2026',
    amount: 45,
    currency: 'USD',
    date: '4 juin 2026',
    method: 'M-Pesa',
    cashier: 'Michel Kitenge',
    status: 'confirmed',
  },
  {
    id: 'pay-p-003',
    childId: 'std-001',
    childName: 'Grâce Kabongo',
    receiptNumber: 'REC-2026-CSL-LUB1-000011',
    label: 'Frais mensuels · juin 2026',
    amount: 45,
    currency: 'USD',
    date: '2 juin 2026',
    method: 'Espèces',
    cashier: 'Clarisse Banza',
    status: 'confirmed',
  },
]

export const parentAnnouncements: ParentAnnouncement[] = [
  {
    id: 'ann-001',
    title: 'Réinscriptions 2026—2027 ouvertes',
    excerpt: 'Vous pouvez confirmer la prochaine classe de Grâce directement depuis votre espace.',
    date: 'Aujourd’hui, 08:15',
    category: 'school',
    unread: true,
    childId: 'std-001',
  },
  {
    id: 'ann-002',
    title: 'Reçu de paiement disponible',
    excerpt: 'Le reçu du paiement de 120 USD pour Grâce peut maintenant être téléchargé.',
    date: 'Hier, 09:28',
    category: 'finance',
    unread: true,
    childId: 'std-001',
  },
  {
    id: 'ann-003',
    title: 'Réunion des parents',
    excerpt: 'La réunion de fin d’année aura lieu samedi 18 juillet à 09 h 00.',
    date: '10 juillet 2026',
    category: 'class',
    unread: false,
  },
]

export const parentRequests: ParentRequest[] = [
  {
    id: 'req-parent-001',
    childId: 'std-001',
    childName: 'Grâce Kabongo',
    type: 'Dérogation',
    submittedAt: '9 juillet 2026',
    status: 'pending',
    detail: 'Report de 75 USD demandé au 31 juillet 2026.',
  },
]

export const parentPayableFees: ParentPayableFee[] = [
  {
    id: 'ppf-001',
    childId: 'std-001',
    childName: 'Grâce Kabongo',
    feeName: 'Minerval mensuel',
    period: 'Juin 2026',
    dueDate: '10 juin 2026',
    amount: 45,
    paidAmount: 45,
    currency: 'USD',
    status: 'covered',
    derogationLabel: 'Soldé',
  },
  {
    id: 'ppf-002',
    childId: 'std-001',
    childName: 'Grâce Kabongo',
    feeName: 'Minerval mensuel',
    period: 'Juillet 2026',
    dueDate: '31 juillet 2026',
    amount: 75,
    paidAmount: 0,
    currency: 'USD',
    status: 'payable',
    derogationLabel: 'Dérogation en attente pour report au 31 juillet',
  },
  {
    id: 'ppf-003',
    childId: 'std-001',
    childName: 'Grâce Kabongo',
    feeName: 'Fournitures',
    period: 'Année 2026',
    dueDate: '15 septembre 2026',
    amount: 35,
    paidAmount: 0,
    currency: 'USD',
    status: 'blocked',
    blockReason: 'Le minerval de juillet doit être soldé ou couvert avant ce frais optionnel.',
  },
]

export const parentSchedule: ScheduleCourse[] = [
  {
    id: 'sch-01',
    childId: 'std-001',
    day: 'Lundi',
    start: '07:30',
    end: '08:20',
    subject: 'Français',
    teacher: 'Mme Kabila',
    room: 'P-01',
    color: 'primary',
  },
  {
    id: 'sch-02',
    childId: 'std-001',
    day: 'Lundi',
    start: '08:20',
    end: '09:10',
    subject: 'Mathématiques',
    teacher: 'M. Kalenga',
    room: 'P-01',
    color: 'info',
  },
  {
    id: 'sch-03',
    childId: 'std-001',
    day: 'Lundi',
    start: '09:30',
    end: '10:20',
    subject: 'Éveil scientifique',
    teacher: 'Mme Kabila',
    room: 'P-01',
    color: 'success',
  },
  {
    id: 'sch-04',
    childId: 'std-001',
    day: 'Mardi',
    start: '07:30',
    end: '08:20',
    subject: 'Lecture',
    teacher: 'Mme Kabila',
    room: 'P-01',
    color: 'primary',
  },
  {
    id: 'sch-05',
    childId: 'std-001',
    day: 'Mardi',
    start: '08:20',
    end: '09:10',
    subject: 'Mathématiques',
    teacher: 'M. Kalenga',
    room: 'P-01',
    color: 'info',
  },
  {
    id: 'sch-06',
    childId: 'std-001',
    day: 'Mercredi',
    start: '07:30',
    end: '08:20',
    subject: 'Français',
    teacher: 'Mme Kabila',
    room: 'P-01',
    color: 'primary',
  },
  {
    id: 'sch-07',
    childId: 'std-001',
    day: 'Mercredi',
    start: '08:20',
    end: '09:10',
    subject: 'Dessin',
    teacher: 'Mme Maloba',
    room: 'Atelier',
    color: 'warning',
  },
  {
    id: 'sch-08',
    childId: 'std-001',
    day: 'Jeudi',
    start: '07:30',
    end: '08:20',
    subject: 'Mathématiques',
    teacher: 'M. Kalenga',
    room: 'P-01',
    color: 'info',
  },
  {
    id: 'sch-09',
    childId: 'std-001',
    day: 'Jeudi',
    start: '09:30',
    end: '10:20',
    subject: 'Éducation civique',
    teacher: 'Mme Kabila',
    room: 'P-01',
    color: 'success',
  },
  {
    id: 'sch-10',
    childId: 'std-001',
    day: 'Vendredi',
    start: '07:30',
    end: '08:20',
    subject: 'Lecture',
    teacher: 'Mme Kabila',
    room: 'P-01',
    color: 'primary',
  },
  {
    id: 'sch-11',
    childId: 'std-001',
    day: 'Vendredi',
    start: '08:20',
    end: '09:10',
    subject: 'Éducation physique',
    teacher: 'M. Mutombo',
    room: 'Terrain',
    color: 'warning',
  },
  {
    id: 'sch-12',
    childId: 'std-014',
    day: 'Lundi',
    start: '08:00',
    end: '09:00',
    subject: 'Éveil',
    teacher: 'Mme Maloba',
    room: 'MAT-03',
    color: 'success',
  },
  {
    id: 'sch-13',
    childId: 'std-014',
    day: 'Mardi',
    start: '08:00',
    end: '09:00',
    subject: 'Langage',
    teacher: 'Mme Maloba',
    room: 'MAT-03',
    color: 'primary',
  },
  {
    id: 'sch-14',
    childId: 'std-014',
    day: 'Mercredi',
    start: '08:00',
    end: '09:00',
    subject: 'Psychomotricité',
    teacher: 'Mme Lunda',
    room: 'Salle jeux',
    color: 'warning',
  },
]

export const parentConversations: ParentConversation[] = [
  {
    id: 'conv-001',
    title: 'Suivi de Grâce',
    participant: 'Mme Nadine Kabila',
    role: 'Titulaire · 1re Primaire A',
    childId: 'std-001',
    childName: 'Grâce Kabongo',
    lastMessage: 'Grâce progresse bien en lecture. Continuez les petits exercices à la maison.',
    lastAt: 'Aujourd’hui, 08:04',
    unread: 1,
    messages: [
      {
        id: 'msg-001',
        sender: 'parent',
        author: 'Vous',
        content: 'Bonjour Madame, comment se passe la lecture de Grâce cette semaine ?',
        time: 'Hier, 18:42',
      },
      {
        id: 'msg-002',
        sender: 'school',
        author: 'Mme Kabila',
        content:
          'Bonjour Madame Kabongo. Grâce progresse bien en lecture. Continuez les petits exercices à la maison.',
        time: 'Aujourd’hui, 08:04',
      },
    ],
  },
  {
    id: 'conv-002',
    title: 'Service financier',
    participant: 'Bureau de la caisse',
    role: 'Administration financière',
    lastMessage: 'Votre demande de dérogation est en cours d’examen.',
    lastAt: '9 juillet 2026',
    unread: 0,
    messages: [
      {
        id: 'msg-003',
        sender: 'school',
        author: 'Service financier',
        content:
          'Votre demande de dérogation est en cours d’examen. Vous recevrez une notification après la décision.',
        time: '9 juillet 2026, 14:20',
      },
    ],
  },
]
