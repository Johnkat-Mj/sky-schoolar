export type StudentStatus = 'active' | 'inactive'
export type StudentSyncStatus = 'synced' | 'pending' | 'error'
export type StudentGender = 'F' | 'M'

export interface StudentEnrollmentHistory {
  year: string
  className: string
  result: string
}

export interface StudentPaymentSummary {
  receipt: string
  label: string
  amount: string
  date: string
}

export interface Student {
  id: string
  matricule: string
  firstName: string
  lastName: string
  gender: StudentGender
  birthDate: string
  birthPlace: string
  className: string
  section: 'Maternelle' | 'Primaire' | 'Secondaire'
  guardianName: string
  guardianPhone: string
  guardianRelation: string
  balance: number
  currency: 'USD' | 'CDF'
  status: StudentStatus
  syncStatus: StudentSyncStatus
  enrollmentDate: string
  attendanceRate: number
  enrollmentHistory: StudentEnrollmentHistory[]
  recentPayments: StudentPaymentSummary[]
}

export const students: Student[] = [
  {
    id: 'std-001',
    matricule: 'EL-0001',
    firstName: 'Grâce',
    lastName: 'Kabongo',
    gender: 'F',
    birthDate: '14 mars 2018',
    birthPlace: 'Lubumbashi',
    className: '1re Primaire A',
    section: 'Primaire',
    guardianName: 'Chantal Kabongo',
    guardianPhone: '+243 997 120 481',
    guardianRelation: 'Mère',
    balance: 75,
    currency: 'USD',
    status: 'active',
    syncStatus: 'synced',
    enrollmentDate: '2 septembre 2025',
    attendanceRate: 96,
    enrollmentHistory: [
      { year: '2025—2026', className: '1re Primaire A', result: 'En cours' },
      { year: '2024—2025', className: '3e Maternelle', result: 'Admise' },
    ],
    recentPayments: [
      { receipt: 'REC-2026-0041', label: 'Minerval', amount: '120 $', date: '8 juillet 2026' },
      { receipt: 'REC-2026-0018', label: 'Frais mensuels', amount: '45 $', date: '4 juin 2026' },
    ],
  },
  {
    id: 'std-002',
    matricule: 'EL-0087',
    firstName: 'Emmanuel',
    lastName: 'Mbuyi',
    gender: 'M',
    birthDate: '22 novembre 2013',
    birthPlace: 'Likasi',
    className: '6e Primaire B',
    section: 'Primaire',
    guardianName: 'Joseph Mbuyi',
    guardianPhone: '+243 812 451 903',
    guardianRelation: 'Père',
    balance: 0,
    currency: 'USD',
    status: 'active',
    syncStatus: 'synced',
    enrollmentDate: '1 septembre 2025',
    attendanceRate: 93,
    enrollmentHistory: [
      { year: '2025—2026', className: '6e Primaire B', result: 'En cours' },
      { year: '2024—2025', className: '5e Primaire B', result: 'Admis' },
    ],
    recentPayments: [
      {
        receipt: 'REC-2026-0042',
        label: 'Frais mensuels',
        amount: '45 $',
        date: '10 juillet 2026',
      },
    ],
  },
  {
    id: 'std-003',
    matricule: 'EL-0122',
    firstName: 'Aline',
    lastName: 'Tshibanda',
    gender: 'F',
    birthDate: '6 janvier 2011',
    birthPlace: 'Kolwezi',
    className: '3e Secondaire A',
    section: 'Secondaire',
    guardianName: 'Béatrice Tshibanda',
    guardianPhone: '+243 991 702 118',
    guardianRelation: 'Tante',
    balance: 180,
    currency: 'USD',
    status: 'active',
    syncStatus: 'pending',
    enrollmentDate: '3 septembre 2025',
    attendanceRate: 88,
    enrollmentHistory: [{ year: '2025—2026', className: '3e Secondaire A', result: 'En cours' }],
    recentPayments: [
      { receipt: 'REC-2026-0043', label: 'Inscription', amount: '250 $', date: '9 juillet 2026' },
    ],
  },
  {
    id: 'std-004',
    matricule: 'EL-0203',
    firstName: 'Joseph',
    lastName: 'Lumumba',
    gender: 'M',
    birthDate: '19 août 2021',
    birthPlace: 'Lubumbashi',
    className: '2e Maternelle',
    section: 'Maternelle',
    guardianName: 'Esther Lumumba',
    guardianPhone: '+243 978 450 022',
    guardianRelation: 'Mère',
    balance: 90,
    currency: 'USD',
    status: 'active',
    syncStatus: 'synced',
    enrollmentDate: '5 septembre 2025',
    attendanceRate: 91,
    enrollmentHistory: [{ year: '2025—2026', className: '2e Maternelle', result: 'En cours' }],
    recentPayments: [
      { receipt: 'REC-2026-0044', label: 'Minerval', amount: '90 $', date: '7 juillet 2026' },
    ],
  },
  {
    id: 'std-005',
    matricule: 'EL-0311',
    firstName: 'Marie',
    lastName: 'Kasongo',
    gender: 'F',
    birthDate: '10 mai 2017',
    birthPlace: 'Kipushi',
    className: '2e Primaire C',
    section: 'Primaire',
    guardianName: 'Patrick Kasongo',
    guardianPhone: '+243 998 340 771',
    guardianRelation: 'Père',
    balance: 45,
    currency: 'USD',
    status: 'active',
    syncStatus: 'synced',
    enrollmentDate: '2 septembre 2025',
    attendanceRate: 98,
    enrollmentHistory: [
      { year: '2025—2026', className: '2e Primaire C', result: 'En cours' },
      { year: '2024—2025', className: '1re Primaire C', result: 'Admise' },
    ],
    recentPayments: [
      { receipt: 'REC-2026-0045', label: 'Frais mensuels', amount: '45 $', date: '6 juillet 2026' },
    ],
  },
  {
    id: 'std-006',
    matricule: 'EL-0044',
    firstName: 'David',
    lastName: 'Ilunga',
    gender: 'M',
    birthDate: '27 février 2009',
    birthPlace: 'Lubumbashi',
    className: '1re Informatique',
    section: 'Secondaire',
    guardianName: 'Rachel Ilunga',
    guardianPhone: '+243 810 620 447',
    guardianRelation: 'Mère',
    balance: 220,
    currency: 'USD',
    status: 'active',
    syncStatus: 'error',
    enrollmentDate: '4 septembre 2025',
    attendanceRate: 84,
    enrollmentHistory: [
      { year: '2025—2026', className: '1re Informatique', result: 'En cours' },
      { year: '2024—2025', className: '8e Secondaire', result: 'Admis' },
    ],
    recentPayments: [
      { receipt: 'REC-2026-0046', label: 'Minerval', amount: '180 $', date: '4 juillet 2026' },
    ],
  },
  {
    id: 'std-007',
    matricule: 'EL-0158',
    firstName: 'Sarah',
    lastName: 'Mukendi',
    gender: 'F',
    birthDate: '8 octobre 2015',
    birthPlace: 'Likasi',
    className: '4e Primaire A',
    section: 'Primaire',
    guardianName: 'Jean Mukendi',
    guardianPhone: '+243 995 041 376',
    guardianRelation: 'Père',
    balance: 0,
    currency: 'USD',
    status: 'active',
    syncStatus: 'synced',
    enrollmentDate: '1 septembre 2025',
    attendanceRate: 95,
    enrollmentHistory: [{ year: '2025—2026', className: '4e Primaire A', result: 'En cours' }],
    recentPayments: [],
  },
  {
    id: 'std-008',
    matricule: 'EL-0092',
    firstName: 'Patrick',
    lastName: 'Ngoy',
    gender: 'M',
    birthDate: '2 avril 2012',
    birthPlace: 'Kolwezi',
    className: '2e Secondaire B',
    section: 'Secondaire',
    guardianName: 'Clarisse Ngoy',
    guardianPhone: '+243 974 510 820',
    guardianRelation: 'Mère',
    balance: 110,
    currency: 'USD',
    status: 'active',
    syncStatus: 'pending',
    enrollmentDate: '6 septembre 2025',
    attendanceRate: 90,
    enrollmentHistory: [{ year: '2025—2026', className: '2e Secondaire B', result: 'En cours' }],
    recentPayments: [],
  },
  {
    id: 'std-009',
    matricule: 'EL-0177',
    firstName: 'Esther',
    lastName: 'Bakala',
    gender: 'F',
    birthDate: '11 décembre 2013',
    birthPlace: 'Lubumbashi',
    className: '6e Primaire A',
    section: 'Primaire',
    guardianName: 'Alain Bakala',
    guardianPhone: '+243 819 221 508',
    guardianRelation: 'Père',
    balance: 150,
    currency: 'USD',
    status: 'active',
    syncStatus: 'synced',
    enrollmentDate: '3 septembre 2025',
    attendanceRate: 87,
    enrollmentHistory: [{ year: '2025—2026', className: '6e Primaire A', result: 'En cours' }],
    recentPayments: [],
  },
  {
    id: 'std-010',
    matricule: 'EL-0231',
    firstName: 'Michel',
    lastName: 'Kabila',
    gender: 'M',
    birthDate: '30 juin 2020',
    birthPlace: 'Kasumbalesa',
    className: '3e Maternelle',
    section: 'Maternelle',
    guardianName: 'Mado Kabila',
    guardianPhone: '+243 993 808 100',
    guardianRelation: 'Mère',
    balance: 40,
    currency: 'USD',
    status: 'active',
    syncStatus: 'synced',
    enrollmentDate: '2 septembre 2025',
    attendanceRate: 94,
    enrollmentHistory: [{ year: '2025—2026', className: '3e Maternelle', result: 'En cours' }],
    recentPayments: [],
  },
  {
    id: 'std-011',
    matricule: 'EL-0018',
    firstName: 'Christelle',
    lastName: 'Manda',
    gender: 'F',
    birthDate: '4 septembre 2012',
    birthPlace: 'Lubumbashi',
    className: '2e Secondaire A',
    section: 'Secondaire',
    guardianName: '—',
    guardianPhone: 'Non renseigné',
    guardianRelation: 'Aucun parent lié',
    balance: 165,
    currency: 'USD',
    status: 'active',
    syncStatus: 'synced',
    enrollmentDate: '8 septembre 2025',
    attendanceRate: 82,
    enrollmentHistory: [{ year: '2025—2026', className: '2e Secondaire A', result: 'En cours' }],
    recentPayments: [],
  },
  {
    id: 'std-012',
    matricule: 'EL-0264',
    firstName: 'Benjamin',
    lastName: 'Kalala',
    gender: 'M',
    birthDate: '16 janvier 2016',
    birthPlace: 'Likasi',
    className: '3e Primaire B',
    section: 'Primaire',
    guardianName: 'Daniel Kalala',
    guardianPhone: '+243 970 404 612',
    guardianRelation: 'Oncle',
    balance: 0,
    currency: 'USD',
    status: 'inactive',
    syncStatus: 'synced',
    enrollmentDate: '1 septembre 2024',
    attendanceRate: 79,
    enrollmentHistory: [{ year: '2024—2025', className: '2e Primaire B', result: 'Retiré' }],
    recentPayments: [],
  },
]

export const studentClasses = [...new Set(students.map(student => student.className))].sort()

export const getStudentFullName = (student: Student) => `${student.firstName} ${student.lastName}`
