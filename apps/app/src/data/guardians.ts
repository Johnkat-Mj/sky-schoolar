export type GuardianAccountStatus = 'active' | 'invited' | 'none'
export type GuardianLinkStatus = 'pending' | 'approved' | 'rejected'

export interface GuardianChild {
  id: string
  name: string
  matricule: string
  className: string
  relation: string
  balance: number
}

export interface Guardian {
  id: string
  name: string
  initials: string
  phone: string
  email?: string
  address: string
  accountStatus: GuardianAccountStatus
  lastActivity: string
  preferredChannel: 'WhatsApp' | 'SMS' | 'Email'
  children: GuardianChild[]
  createdAt: string
  notes?: string
}

export interface GuardianLinkRequest {
  id: string
  guardianName: string
  phone: string
  email?: string
  studentName: string
  matricule: string
  relation: string
  submittedAt: string
  verification: 'matched' | 'review' | 'unmatched'
  status: GuardianLinkStatus
}

export const guardians: Guardian[] = [
  {
    id: 'gua-001',
    name: 'Chantal Kabongo',
    initials: 'CK',
    phone: '+243 997 120 481',
    email: 'chantal.kabongo@email.cd',
    address: 'Quartier Golf, Lubumbashi',
    accountStatus: 'active',
    lastActivity: 'Aujourd’hui, 08:42',
    preferredChannel: 'WhatsApp',
    createdAt: '2 septembre 2024',
    children: [
      {
        id: 'std-001',
        name: 'Grâce Kabongo',
        matricule: 'EL-0001',
        className: '1re Primaire A',
        relation: 'Mère',
        balance: 75,
      },
      {
        id: 'std-014',
        name: 'Chris Kabongo',
        matricule: 'EL-0412',
        className: '3e Maternelle',
        relation: 'Mère',
        balance: 0,
      },
    ],
    notes: 'Préfère recevoir les rappels après 17 h.',
  },
  {
    id: 'gua-002',
    name: 'Joseph Mbuyi',
    initials: 'JM',
    phone: '+243 812 451 903',
    email: 'j.mbuyi@email.cd',
    address: 'Kamalondo, Lubumbashi',
    accountStatus: 'active',
    lastActivity: 'Hier, 19:16',
    preferredChannel: 'SMS',
    createdAt: '1 septembre 2023',
    children: [
      {
        id: 'std-002',
        name: 'Emmanuel Mbuyi',
        matricule: 'EL-0087',
        className: '6e Primaire B',
        relation: 'Père',
        balance: 0,
      },
    ],
  },
  {
    id: 'gua-003',
    name: 'Béatrice Tshibanda',
    initials: 'BT',
    phone: '+243 991 702 118',
    address: 'Katuba, Lubumbashi',
    accountStatus: 'invited',
    lastActivity: 'Invitation envoyée le 11 juil.',
    preferredChannel: 'SMS',
    createdAt: '3 septembre 2025',
    children: [
      {
        id: 'std-003',
        name: 'Aline Tshibanda',
        matricule: 'EL-0122',
        className: '3e Secondaire A',
        relation: 'Tante',
        balance: 180,
      },
    ],
  },
  {
    id: 'gua-004',
    name: 'Esther Lumumba',
    initials: 'EL',
    phone: '+243 978 450 022',
    email: 'esther.lumumba@email.cd',
    address: 'Annexe, Lubumbashi',
    accountStatus: 'none',
    lastActivity: 'Aucune connexion',
    preferredChannel: 'WhatsApp',
    createdAt: '5 septembre 2025',
    children: [
      {
        id: 'std-004',
        name: 'Joseph Lumumba',
        matricule: 'EL-0203',
        className: '2e Maternelle',
        relation: 'Mère',
        balance: 90,
      },
    ],
  },
  {
    id: 'gua-005',
    name: 'Patrick Kasongo',
    initials: 'PK',
    phone: '+243 998 340 771',
    email: 'patrick.kasongo@email.cd',
    address: 'Kipushi',
    accountStatus: 'active',
    lastActivity: '10 juil. 2026, 14:03',
    preferredChannel: 'Email',
    createdAt: '2 septembre 2024',
    children: [
      {
        id: 'std-005',
        name: 'Marie Kasongo',
        matricule: 'EL-0311',
        className: '2e Primaire C',
        relation: 'Père',
        balance: 45,
      },
    ],
  },
  {
    id: 'gua-006',
    name: 'Rachel Ilunga',
    initials: 'RI',
    phone: '+243 810 620 447',
    address: 'Kenya, Lubumbashi',
    accountStatus: 'none',
    lastActivity: 'Aucune connexion',
    preferredChannel: 'SMS',
    createdAt: '4 septembre 2025',
    children: [
      {
        id: 'std-006',
        name: 'David Ilunga',
        matricule: 'EL-0044',
        className: '1re Informatique',
        relation: 'Mère',
        balance: 220,
      },
    ],
  },
  {
    id: 'gua-007',
    name: 'Jean Mukendi',
    initials: 'JM',
    phone: '+243 995 041 376',
    email: 'jean.mukendi@email.cd',
    address: 'Likasi',
    accountStatus: 'active',
    lastActivity: '8 juil. 2026, 07:50',
    preferredChannel: 'WhatsApp',
    createdAt: '1 septembre 2025',
    children: [
      {
        id: 'std-007',
        name: 'Sarah Mukendi',
        matricule: 'EL-0158',
        className: '4e Primaire A',
        relation: 'Père',
        balance: 0,
      },
    ],
  },
  {
    id: 'gua-008',
    name: 'Clarisse Ngoy',
    initials: 'CN',
    phone: '+243 974 510 820',
    address: 'Kolwezi',
    accountStatus: 'invited',
    lastActivity: 'Invitation envoyée le 9 juil.',
    preferredChannel: 'SMS',
    createdAt: '2 septembre 2025',
    children: [
      {
        id: 'std-008',
        name: 'Patrick Ngoy',
        matricule: 'EL-0092',
        className: '2e Secondaire B',
        relation: 'Mère',
        balance: 110,
      },
    ],
  },
]

export const guardianLinkRequests: GuardianLinkRequest[] = [
  {
    id: 'link-001',
    guardianName: 'Fabrice Kalala',
    phone: '+243 821 330 194',
    email: 'f.kalala@email.cd',
    studentName: 'Divine Kalala',
    matricule: 'EL-0276',
    relation: 'Père',
    submittedAt: 'Aujourd’hui, 09:12',
    verification: 'matched',
    status: 'pending',
  },
  {
    id: 'link-002',
    guardianName: 'Mireille Kanku',
    phone: '+243 992 881 760',
    studentName: 'Aaron Kanku',
    matricule: 'EL-0199',
    relation: 'Tante',
    submittedAt: 'Hier, 16:45',
    verification: 'review',
    status: 'pending',
  },
  {
    id: 'link-003',
    guardianName: 'Didier Mutombo',
    phone: '+243 973 204 511',
    email: 'didier.mutombo@email.cd',
    studentName: 'Gloria Mutombo',
    matricule: 'EL-0338',
    relation: 'Oncle',
    submittedAt: '10 juil. 2026, 11:08',
    verification: 'unmatched',
    status: 'pending',
  },
]
