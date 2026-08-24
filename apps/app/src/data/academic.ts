export type AcademicSectionId = 'maternelle' | 'primaire' | 'secondaire'
export type AcademicStatus = 'active' | 'inactive'

export interface AcademicClass {
  id: string
  name: string
  sectionId: AcademicSectionId
  levelId: string
  levelName: string
  optionId?: string
  optionName?: string
  enrolled: number
  capacity: number
  room: string
  headTeacher: string
  status: AcademicStatus
}

export interface AcademicLevel {
  id: string
  name: string
  shortName: string
  sectionId: AcademicSectionId
  order: number
  nextLevelId?: string
  nextLevelName?: string
  classIds: string[]
  usesOptions?: boolean
}

export interface AcademicSection {
  id: AcademicSectionId
  name: string
  code: string
  icon: string
  status: AcademicStatus
  levelIds: string[]
  description: string
}

export interface ClassOption {
  id: string
  name: string
  code: string
  description: string
  classCount: number
  studentCount: number
  status: AcademicStatus
  color: string
}

export type SchoolYearStatus = 'active' | 'planned' | 'closed'

export interface SchoolYear {
  id: string
  name: string
  startDate: string
  endDate: string
  enrollmentStartDate: string
  enrollmentEndDate: string
  status: SchoolYearStatus
  students: number
  classes: number
  enrollments: number
  financeLocked: boolean
  note: string
  timeline: Array<{
    id: string
    title: string
    detail: string
    date: string
    tone: 'success' | 'info' | 'warning'
  }>
}

export const academicSections: AcademicSection[] = [
  {
    id: 'maternelle',
    name: 'Maternelle',
    code: 'MAT',
    icon: 'ph--balloon',
    status: 'active',
    levelIds: ['mat-1', 'mat-2', 'mat-3'],
    description: 'Cycle préscolaire organisé en trois niveaux.',
  },
  {
    id: 'primaire',
    name: 'Primaire',
    code: 'PRI',
    icon: 'ph--books',
    status: 'active',
    levelIds: ['pri-1', 'pri-2', 'pri-3', 'pri-4', 'pri-5', 'pri-6'],
    description: 'Enseignement primaire de la 1ère à la 6ème année.',
  },
  {
    id: 'secondaire',
    name: 'Secondaire',
    code: 'SEC',
    icon: 'ph--graduation-cap',
    status: 'active',
    levelIds: ['sec-7', 'sec-8', 'hum-1', 'hum-2', 'hum-3', 'hum-4'],
    description: 'Cycle terminal commun puis humanités avec options.',
  },
]

export const academicLevels: AcademicLevel[] = [
  {
    id: 'mat-1',
    name: '1ère Maternelle',
    shortName: '1ère MAT',
    sectionId: 'maternelle',
    order: 1,
    nextLevelId: 'mat-2',
    nextLevelName: '2ème Maternelle',
    classIds: ['mat-1-a'],
  },
  {
    id: 'mat-2',
    name: '2ème Maternelle',
    shortName: '2ème MAT',
    sectionId: 'maternelle',
    order: 2,
    nextLevelId: 'mat-3',
    nextLevelName: '3ème Maternelle',
    classIds: ['mat-2-a'],
  },
  {
    id: 'mat-3',
    name: '3ème Maternelle',
    shortName: '3ème MAT',
    sectionId: 'maternelle',
    order: 3,
    nextLevelId: 'pri-1',
    nextLevelName: '1ère Primaire',
    classIds: ['mat-3-a'],
  },
  {
    id: 'pri-1',
    name: '1ère Primaire',
    shortName: '1ère PRI',
    sectionId: 'primaire',
    order: 1,
    nextLevelId: 'pri-2',
    nextLevelName: '2ème Primaire',
    classIds: ['pri-1-a', 'pri-1-b'],
  },
  {
    id: 'pri-2',
    name: '2ème Primaire',
    shortName: '2ème PRI',
    sectionId: 'primaire',
    order: 2,
    nextLevelId: 'pri-3',
    nextLevelName: '3ème Primaire',
    classIds: ['pri-2-a', 'pri-2-b', 'pri-2-c'],
  },
  {
    id: 'pri-3',
    name: '3ème Primaire',
    shortName: '3ème PRI',
    sectionId: 'primaire',
    order: 3,
    nextLevelId: 'pri-4',
    nextLevelName: '4ème Primaire',
    classIds: ['pri-3-a', 'pri-3-b'],
  },
  {
    id: 'pri-4',
    name: '4ème Primaire',
    shortName: '4ème PRI',
    sectionId: 'primaire',
    order: 4,
    nextLevelId: 'pri-5',
    nextLevelName: '5ème Primaire',
    classIds: ['pri-4-a'],
  },
  {
    id: 'pri-5',
    name: '5ème Primaire',
    shortName: '5ème PRI',
    sectionId: 'primaire',
    order: 5,
    nextLevelId: 'pri-6',
    nextLevelName: '6ème Primaire',
    classIds: ['pri-5-a'],
  },
  {
    id: 'pri-6',
    name: '6ème Primaire',
    shortName: '6ème PRI',
    sectionId: 'primaire',
    order: 6,
    nextLevelId: 'sec-7',
    nextLevelName: '7ème Secondaire',
    classIds: ['pri-6-a', 'pri-6-b'],
  },
  {
    id: 'sec-7',
    name: '7ème Secondaire',
    shortName: '7ème',
    sectionId: 'secondaire',
    order: 1,
    nextLevelId: 'sec-8',
    nextLevelName: '8ème Secondaire',
    classIds: ['sec-7-a', 'sec-7-b'],
  },
  {
    id: 'sec-8',
    name: '8ème Secondaire',
    shortName: '8ème',
    sectionId: 'secondaire',
    order: 2,
    nextLevelId: 'hum-1',
    nextLevelName: '1ère Humanités',
    classIds: ['sec-8-a'],
    usesOptions: false,
  },
  {
    id: 'hum-1',
    name: '1ère Humanités',
    shortName: '1ère HUM',
    sectionId: 'secondaire',
    order: 3,
    nextLevelId: 'hum-2',
    nextLevelName: '2ème Humanités',
    classIds: ['hum-1-info', 'hum-1-peda'],
    usesOptions: true,
  },
  {
    id: 'hum-2',
    name: '2ème Humanités',
    shortName: '2ème HUM',
    sectionId: 'secondaire',
    order: 4,
    nextLevelId: 'hum-3',
    nextLevelName: '3ème Humanités',
    classIds: ['hum-2-info', 'hum-2-peda'],
    usesOptions: true,
  },
  {
    id: 'hum-3',
    name: '3ème Humanités',
    shortName: '3ème HUM',
    sectionId: 'secondaire',
    order: 5,
    nextLevelId: 'hum-4',
    nextLevelName: '4ème Humanités',
    classIds: ['hum-3-info', 'hum-3-peda'],
    usesOptions: true,
  },
  {
    id: 'hum-4',
    name: '4ème Humanités',
    shortName: '4ème HUM',
    sectionId: 'secondaire',
    order: 6,
    classIds: ['hum-4-info', 'hum-4-peda'],
    usesOptions: true,
  },
]

const classSeed: Array<
  [
    string,
    string,
    AcademicSectionId,
    string,
    string,
    number,
    number,
    string,
    string,
    string?,
    string?,
  ]
> = [
  [
    'mat-1-a',
    '1ère Maternelle A',
    'maternelle',
    'mat-1',
    '1ère Maternelle',
    22,
    25,
    'M-01',
    'Chantal Kanku',
  ],
  [
    'mat-2-a',
    '2ème Maternelle A',
    'maternelle',
    'mat-2',
    '2ème Maternelle',
    24,
    25,
    'M-02',
    'Béatrice Lukusa',
  ],
  [
    'mat-3-a',
    '3ème Maternelle A',
    'maternelle',
    'mat-3',
    '3ème Maternelle',
    21,
    25,
    'M-03',
    'Mireille Kabeya',
  ],
  [
    'pri-1-a',
    '1ère Primaire A',
    'primaire',
    'pri-1',
    '1ère Primaire',
    36,
    40,
    'P-01',
    'Grâce Kalala',
  ],
  [
    'pri-1-b',
    '1ère Primaire B',
    'primaire',
    'pri-1',
    '1ère Primaire',
    33,
    40,
    'P-02',
    'David Mutombo',
  ],
  [
    'pri-2-a',
    '2ème Primaire A',
    'primaire',
    'pri-2',
    '2ème Primaire',
    38,
    40,
    'P-03',
    'Esther Tshiala',
  ],
  [
    'pri-2-b',
    '2ème Primaire B',
    'primaire',
    'pri-2',
    '2ème Primaire',
    39,
    40,
    'P-04',
    'Aimé Ilunga',
  ],
  [
    'pri-2-c',
    '2ème Primaire C',
    'primaire',
    'pri-2',
    '2ème Primaire',
    31,
    40,
    'P-05',
    'Sarah Mbuyi',
  ],
  [
    'pri-3-a',
    '3ème Primaire A',
    'primaire',
    'pri-3',
    '3ème Primaire',
    37,
    40,
    'P-06',
    'Jean-Claude Ngoy',
  ],
  [
    'pri-3-b',
    '3ème Primaire B',
    'primaire',
    'pri-3',
    '3ème Primaire',
    35,
    40,
    'P-07',
    'Noëlla Kabila',
  ],
  [
    'pri-4-a',
    '4ème Primaire A',
    'primaire',
    'pri-4',
    '4ème Primaire',
    39,
    40,
    'P-08',
    'Michel Lwamba',
  ],
  [
    'pri-5-a',
    '5ème Primaire A',
    'primaire',
    'pri-5',
    '5ème Primaire',
    34,
    40,
    'P-09',
    'Aline Mpoyo',
  ],
  [
    'pri-6-a',
    '6ème Primaire A',
    'primaire',
    'pri-6',
    '6ème Primaire',
    40,
    40,
    'P-10',
    'Patrick Kabongo',
  ],
  [
    'pri-6-b',
    '6ème Primaire B',
    'primaire',
    'pri-6',
    '6ème Primaire',
    36,
    40,
    'P-11',
    'Jeanne Bakala',
  ],
  ['sec-7-a', '7ème A', 'secondaire', 'sec-7', '7ème Secondaire', 42, 45, 'S-01', 'Joseph Manda'],
  [
    'sec-7-b',
    '7ème B',
    'secondaire',
    'sec-7',
    '7ème Secondaire',
    39,
    45,
    'S-02',
    'Pauline Kasongo',
  ],
  [
    'sec-8-a',
    '8ème A',
    'secondaire',
    'sec-8',
    '8ème Secondaire',
    44,
    45,
    'S-03',
    'Alain Tshibanda',
  ],
  [
    'hum-1-info',
    '1ère Informatique',
    'secondaire',
    'hum-1',
    '1ère Humanités',
    28,
    35,
    'H-01',
    'Fabrice Nkongolo',
    'info',
    'Informatique',
  ],
  [
    'hum-1-peda',
    '1ère Pédagogie',
    'secondaire',
    'hum-1',
    '1ère Humanités',
    32,
    35,
    'H-02',
    'Rachel Ilunga',
    'peda',
    'Pédagogie générale',
  ],
  [
    'hum-2-info',
    '2ème Informatique',
    'secondaire',
    'hum-2',
    '2ème Humanités',
    26,
    35,
    'H-03',
    'Didier Mwamba',
    'info',
    'Informatique',
  ],
  [
    'hum-2-peda',
    '2ème Pédagogie',
    'secondaire',
    'hum-2',
    '2ème Humanités',
    29,
    35,
    'H-04',
    'Marie Mukendi',
    'peda',
    'Pédagogie générale',
  ],
  [
    'hum-3-info',
    '3ème Informatique',
    'secondaire',
    'hum-3',
    '3ème Humanités',
    24,
    35,
    'H-05',
    'Fabrice Nkongolo',
    'info',
    'Informatique',
  ],
  [
    'hum-3-peda',
    '3ème Pédagogie',
    'secondaire',
    'hum-3',
    '3ème Humanités',
    27,
    35,
    'H-06',
    'Rachel Ilunga',
    'peda',
    'Pédagogie générale',
  ],
  [
    'hum-4-info',
    '4ème Informatique',
    'secondaire',
    'hum-4',
    '4ème Humanités',
    21,
    35,
    'H-07',
    'Didier Mwamba',
    'info',
    'Informatique',
  ],
  [
    'hum-4-peda',
    '4ème Pédagogie',
    'secondaire',
    'hum-4',
    '4ème Humanités',
    25,
    35,
    'H-08',
    'Marie Mukendi',
    'peda',
    'Pédagogie générale',
  ],
]

export const academicClasses: AcademicClass[] = classSeed.map(
  ([
    id,
    name,
    sectionId,
    levelId,
    levelName,
    enrolled,
    capacity,
    room,
    headTeacher,
    optionId,
    optionName,
  ]) => ({
    id,
    name,
    sectionId,
    levelId,
    levelName,
    enrolled,
    capacity,
    room,
    headTeacher,
    optionId,
    optionName,
    status: 'active',
  }),
)

export const classOptions: ClassOption[] = [
  {
    id: 'info',
    name: 'Informatique',
    code: 'INFO',
    description: 'Programmation, systèmes, réseaux et outils numériques.',
    classCount: 4,
    studentCount: 99,
    status: 'active',
    color: 'bg-info/10 text-info',
  },
  {
    id: 'peda',
    name: 'Pédagogie générale',
    code: 'PEDA',
    description: 'Sciences de l’éducation et pratique pédagogique.',
    classCount: 4,
    studentCount: 113,
    status: 'active',
    color: 'bg-success/10 text-success',
  },
  {
    id: 'meca',
    name: 'Mécanique automobile',
    code: 'MECA',
    description: 'Mécanique, entretien et diagnostic automobile.',
    classCount: 0,
    studentCount: 0,
    status: 'inactive',
    color: 'bg-warning/10 text-warning',
  },
]

export const schoolYears: SchoolYear[] = [
  {
    id: '2025-2026',
    name: '2025 — 2026',
    startDate: '1 sept. 2025',
    endDate: '2 juil. 2026',
    enrollmentStartDate: '1 juin 2025',
    enrollmentEndDate: '30 sept. 2025',
    status: 'active',
    students: 872,
    classes: 25,
    enrollments: 901,
    financeLocked: false,
    note: 'Année active pour toutes les opérations scolaires et financières.',
    timeline: [
      {
        id: 'y1-3',
        title: 'Inscriptions clôturées',
        detail: 'Le portail public reste disponible pour les demandes spéciales',
        date: '30 sept. 2025',
        tone: 'info',
      },
      {
        id: 'y1-2',
        title: 'Année activée',
        detail: '872 élèves et 25 classes initialisés',
        date: '1 sept. 2025',
        tone: 'success',
      },
      {
        id: 'y1-1',
        title: 'Année créée',
        detail: 'Configuration préparée par Grâce Kabeya',
        date: '12 mai 2025',
        tone: 'info',
      },
    ],
  },
  {
    id: '2026-2027',
    name: '2026 — 2027',
    startDate: '7 sept. 2026',
    endDate: '2 juil. 2027',
    enrollmentStartDate: '15 juin 2026',
    enrollmentEndDate: '30 sept. 2026',
    status: 'planned',
    students: 0,
    classes: 25,
    enrollments: 146,
    financeLocked: false,
    note: 'Préparation en cours. Les inscriptions en ligne sont ouvertes.',
    timeline: [
      {
        id: 'y2-2',
        title: 'Inscriptions ouvertes',
        detail: '146 demandes reçues depuis le portail public',
        date: '15 juin 2026',
        tone: 'success',
      },
      {
        id: 'y2-1',
        title: 'Année créée',
        detail: 'Structure copiée depuis 2025 — 2026',
        date: '2 juin 2026',
        tone: 'info',
      },
    ],
  },
  {
    id: '2024-2025',
    name: '2024 — 2025',
    startDate: '2 sept. 2024',
    endDate: '3 juil. 2025',
    enrollmentStartDate: '1 juin 2024',
    enrollmentEndDate: '30 sept. 2024',
    status: 'closed',
    students: 831,
    classes: 24,
    enrollments: 846,
    financeLocked: true,
    note: 'Année clôturée. Les données sont disponibles en lecture seule.',
    timeline: [
      {
        id: 'y3-2',
        title: 'Année clôturée',
        detail: 'Finances verrouillées et réinscriptions préparées',
        date: '12 juil. 2025',
        tone: 'warning',
      },
      {
        id: 'y3-1',
        title: 'Année activée',
        detail: 'Ouverture officielle de l’année',
        date: '2 sept. 2024',
        tone: 'success',
      },
    ],
  },
]

export const getAcademicClass = (id?: string | null) => academicClasses.find(item => item.id === id)
export const getAcademicLevel = (id?: string | null) => academicLevels.find(item => item.id === id)
