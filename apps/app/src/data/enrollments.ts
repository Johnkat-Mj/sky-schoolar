export type EnrollmentStatus =
  | 'draft'
  | 'pending'
  | 'incomplete'
  | 'validated'
  | 'rejected'
  | 'active'

export type EnrollmentRequestType = 'new' | 'reenrollment' | 'special'
export type EnrollmentOrigin = 'staff' | 'parent_online'
export type EnrollmentSyncStatus = 'synced' | 'pending' | 'error'
export type EnrollmentDocumentStatus = 'verified' | 'review' | 'missing'

export interface EnrollmentDocument {
  id: string
  name: string
  status: EnrollmentDocumentStatus
  fileName?: string
}

export interface EnrollmentTimelineEntry {
  id: string
  title: string
  detail: string
  date: string
  tone?: 'neutral' | 'success' | 'warning' | 'danger'
}

export interface Enrollment {
  id: string
  dossierNumber: string
  requestType: EnrollmentRequestType
  status: EnrollmentStatus
  origin: EnrollmentOrigin
  syncStatus: EnrollmentSyncStatus
  studentFirstName: string
  studentLastName: string
  studentGender: 'F' | 'M'
  birthDate: string
  birthPlace: string
  requestedClass: string
  assignedClass?: string
  previousClass?: string
  previousSchool?: string
  transferReason?: string
  guardianName: string
  guardianRelation: string
  guardianPhone: string
  guardianEmail?: string
  submittedAt?: string
  submittedBy: string
  internalNote?: string
  duplicateWarning?: string
  documents: EnrollmentDocument[]
  timeline: EnrollmentTimelineEntry[]
}

export const enrollmentClasses = [
  '2e Maternelle',
  '1re Primaire A',
  '2e Primaire C',
  '4e Primaire A',
  '6e Primaire B',
  '1re Secondaire A',
  '2e Secondaire B',
  '3e Secondaire A',
  '1re Informatique',
]

export const enrollments: Enrollment[] = [
  {
    id: 'enr-001',
    dossierNumber: 'INS-2026-0214',
    requestType: 'new',
    status: 'pending',
    origin: 'parent_online',
    syncStatus: 'synced',
    studentFirstName: 'Naomie',
    studentLastName: 'Kanku',
    studentGender: 'F',
    birthDate: '18 avril 2019',
    birthPlace: 'Lubumbashi',
    requestedClass: '1re Primaire A',
    guardianName: 'Mireille Kanku',
    guardianRelation: 'Mère',
    guardianPhone: '+243 997 451 820',
    guardianEmail: 'mireille.kanku@example.cd',
    submittedAt: '13 juillet 2026 · 08:42',
    submittedBy: 'Mireille Kanku',
    internalNote: 'Le parent souhaite une visite de l’école avant la rentrée.',
    documents: [
      { id: 'doc-1', name: 'Acte de naissance', status: 'verified', fileName: 'acte-naomie.pdf' },
      { id: 'doc-2', name: 'Photo passeport', status: 'review', fileName: 'photo-naomie.jpg' },
      { id: 'doc-3', name: 'Fiche médicale', status: 'missing' },
    ],
    timeline: [
      {
        id: 'tl-1',
        title: 'Dossier soumis',
        detail: 'Formulaire public',
        date: '13 juil. · 08:42',
      },
      {
        id: 'tl-2',
        title: 'Téléphone confirmé',
        detail: 'Code SMS validé',
        date: '13 juil. · 08:45',
        tone: 'success',
      },
      {
        id: 'tl-3',
        title: 'Revue administrative',
        detail: 'Assigné à Grâce Kabeya',
        date: 'Aujourd’hui',
        tone: 'warning',
      },
    ],
  },
  {
    id: 'enr-002',
    dossierNumber: 'REI-2026-0089',
    requestType: 'reenrollment',
    status: 'validated',
    origin: 'parent_online',
    syncStatus: 'synced',
    studentFirstName: 'Emmanuel',
    studentLastName: 'Mbuyi',
    studentGender: 'M',
    birthDate: '7 novembre 2014',
    birthPlace: 'Likasi',
    requestedClass: '1re Secondaire A',
    assignedClass: '1re Secondaire A',
    previousClass: '6e Primaire B',
    guardianName: 'Joseph Mbuyi',
    guardianRelation: 'Père',
    guardianPhone: '+243 812 451 903',
    submittedAt: '12 juillet 2026 · 17:20',
    submittedBy: 'Joseph Mbuyi',
    documents: [
      {
        id: 'doc-4',
        name: 'Bulletin annuel',
        status: 'verified',
        fileName: 'bulletin-emmanuel.pdf',
      },
    ],
    timeline: [
      {
        id: 'tl-4',
        title: 'Réinscription demandée',
        detail: 'Depuis le portail parent',
        date: '12 juil. · 17:20',
      },
      {
        id: 'tl-5',
        title: 'Élève existant confirmé',
        detail: 'Matricule EL-0087',
        date: '12 juil. · 17:24',
        tone: 'success',
      },
      {
        id: 'tl-6',
        title: 'Dossier validé',
        detail: 'Par Grâce Kabeya',
        date: '13 juil. · 08:10',
        tone: 'success',
      },
    ],
  },
  {
    id: 'enr-003',
    dossierNumber: 'ISP-2026-0031',
    requestType: 'special',
    status: 'incomplete',
    origin: 'parent_online',
    syncStatus: 'pending',
    studentFirstName: 'Prisca',
    studentLastName: 'Mutombo',
    studentGender: 'F',
    birthDate: '22 janvier 2011',
    birthPlace: 'Kolwezi',
    requestedClass: '3e Secondaire A',
    previousClass: '2e Secondaire',
    previousSchool: 'Institut Umoja',
    transferReason: 'Déménagement familial vers Lubumbashi.',
    guardianName: 'Alain Mutombo',
    guardianRelation: 'Père',
    guardianPhone: '+243 995 118 042',
    submittedAt: '11 juillet 2026 · 14:05',
    submittedBy: 'Alain Mutombo',
    internalNote: 'Attestation de fréquentation requise avant validation.',
    documents: [
      {
        id: 'doc-5',
        name: 'Bulletin scolaire',
        status: 'verified',
        fileName: 'bulletin-prisca.pdf',
      },
      {
        id: 'doc-6',
        name: 'Certificat de transfert',
        status: 'review',
        fileName: 'transfert-prisca.pdf',
      },
      { id: 'doc-7', name: 'Attestation de fréquentation', status: 'missing' },
    ],
    timeline: [
      {
        id: 'tl-7',
        title: 'Dossier soumis',
        detail: 'Inscription spéciale',
        date: '11 juil. · 14:05',
      },
      {
        id: 'tl-8',
        title: 'Complément demandé',
        detail: 'Attestation de fréquentation',
        date: '12 juil. · 09:14',
        tone: 'warning',
      },
    ],
  },
  {
    id: 'enr-004',
    dossierNumber: 'INS-2026-0211',
    requestType: 'new',
    status: 'draft',
    origin: 'staff',
    syncStatus: 'synced',
    studentFirstName: 'Joël',
    studentLastName: 'Ilunga',
    studentGender: 'M',
    birthDate: '3 mars 2018',
    birthPlace: 'Lubumbashi',
    requestedClass: '2e Primaire C',
    guardianName: 'Rachel Ilunga',
    guardianRelation: 'Tante',
    guardianPhone: '+243 810 620 447',
    submittedBy: 'Grâce Kabeya',
    documents: [
      { id: 'doc-8', name: 'Acte de naissance', status: 'review', fileName: 'acte-joel.pdf' },
    ],
    timeline: [
      { id: 'tl-9', title: 'Brouillon créé', detail: 'Par Grâce Kabeya', date: '10 juil. · 15:32' },
    ],
  },
  {
    id: 'enr-005',
    dossierNumber: 'INS-2026-0208',
    requestType: 'new',
    status: 'active',
    origin: 'staff',
    syncStatus: 'synced',
    studentFirstName: 'Clarisse',
    studentLastName: 'Banza',
    studentGender: 'F',
    birthDate: '29 août 2020',
    birthPlace: 'Lubumbashi',
    requestedClass: '2e Maternelle',
    assignedClass: '2e Maternelle',
    guardianName: 'Patrick Banza',
    guardianRelation: 'Père',
    guardianPhone: '+243 998 240 771',
    submittedAt: '8 juillet 2026 · 10:18',
    submittedBy: 'Grâce Kabeya',
    documents: [
      { id: 'doc-9', name: 'Acte de naissance', status: 'verified', fileName: 'acte-clarisse.pdf' },
      { id: 'doc-10', name: 'Photo passeport', status: 'verified', fileName: 'photo-clarisse.jpg' },
    ],
    timeline: [
      {
        id: 'tl-10',
        title: 'Dossier créé',
        detail: 'Accueil administratif',
        date: '8 juil. · 10:18',
      },
      {
        id: 'tl-11',
        title: 'Dossier validé',
        detail: 'Classe confirmée',
        date: '8 juil. · 11:02',
        tone: 'success',
      },
      {
        id: 'tl-12',
        title: 'Inscription activée',
        detail: 'Matricule EL-1285',
        date: '8 juil. · 11:10',
        tone: 'success',
      },
    ],
  },
  {
    id: 'enr-006',
    dossierNumber: 'REI-2026-0084',
    requestType: 'reenrollment',
    status: 'pending',
    origin: 'staff',
    syncStatus: 'error',
    studentFirstName: 'Sarah',
    studentLastName: 'Mukendi',
    studentGender: 'F',
    birthDate: '9 mai 2016',
    birthPlace: 'Lubumbashi',
    requestedClass: '5e Primaire A',
    previousClass: '4e Primaire A',
    guardianName: 'Jean Mukendi',
    guardianRelation: 'Père',
    guardianPhone: '+243 995 041 376',
    submittedAt: '7 juillet 2026 · 12:35',
    submittedBy: 'Grâce Kabeya',
    duplicateWarning: 'Une inscription active existe peut-être déjà pour cette année.',
    documents: [
      { id: 'doc-11', name: 'Bulletin annuel', status: 'verified', fileName: 'bulletin-sarah.pdf' },
    ],
    timeline: [
      {
        id: 'tl-13',
        title: 'Réinscription créée',
        detail: 'Depuis le dossier élève',
        date: '7 juil. · 12:35',
      },
      {
        id: 'tl-14',
        title: 'Alerte de correspondance',
        detail: 'Vérification manuelle nécessaire',
        date: '7 juil. · 12:36',
        tone: 'danger',
      },
    ],
  },
  {
    id: 'enr-007',
    dossierNumber: 'ISP-2026-0028',
    requestType: 'special',
    status: 'rejected',
    origin: 'parent_online',
    syncStatus: 'synced',
    studentFirstName: 'Junior',
    studentLastName: 'Kipushi',
    studentGender: 'M',
    birthDate: '15 décembre 2012',
    birthPlace: 'Kasumbalesa',
    requestedClass: '2e Secondaire B',
    previousClass: '1re Secondaire',
    previousSchool: 'Collège Les Aigles',
    transferReason: 'Changement d’établissement.',
    guardianName: 'Thérèse Kipushi',
    guardianRelation: 'Mère',
    guardianPhone: '+243 974 510 820',
    submittedAt: '5 juillet 2026 · 16:11',
    submittedBy: 'Thérèse Kipushi',
    internalNote: 'Classe demandée complète. Le parent a été orienté vers une autre option.',
    documents: [
      {
        id: 'doc-12',
        name: 'Bulletin scolaire',
        status: 'verified',
        fileName: 'bulletin-junior.pdf',
      },
    ],
    timeline: [
      {
        id: 'tl-15',
        title: 'Dossier soumis',
        detail: 'Formulaire public',
        date: '5 juil. · 16:11',
      },
      {
        id: 'tl-16',
        title: 'Dossier rejeté',
        detail: 'Capacité de classe atteinte',
        date: '6 juil. · 09:40',
        tone: 'danger',
      },
    ],
  },
  {
    id: 'enr-008',
    dossierNumber: 'INS-2026-0199',
    requestType: 'new',
    status: 'validated',
    origin: 'parent_online',
    syncStatus: 'pending',
    studentFirstName: 'Merveille',
    studentLastName: 'Kabeya',
    studentGender: 'F',
    birthDate: '6 février 2017',
    birthPlace: 'Likasi',
    requestedClass: '4e Primaire A',
    assignedClass: '4e Primaire A',
    guardianName: 'Solange Kabeya',
    guardianRelation: 'Mère',
    guardianPhone: '+243 993 808 100',
    submittedAt: '3 juillet 2026 · 11:22',
    submittedBy: 'Solange Kabeya',
    documents: [
      {
        id: 'doc-13',
        name: 'Acte de naissance',
        status: 'verified',
        fileName: 'acte-merveille.pdf',
      },
      {
        id: 'doc-14',
        name: 'Photo passeport',
        status: 'verified',
        fileName: 'photo-merveille.jpg',
      },
    ],
    timeline: [
      {
        id: 'tl-17',
        title: 'Dossier soumis',
        detail: 'Formulaire public',
        date: '3 juil. · 11:22',
      },
      {
        id: 'tl-18',
        title: 'Dossier validé',
        detail: 'En attente d’activation',
        date: '4 juil. · 08:30',
        tone: 'success',
      },
    ],
  },
]

export function getEnrollmentStudentName(enrollment: Enrollment) {
  return `${enrollment.studentFirstName} ${enrollment.studentLastName}`
}

export function getDocumentProgress(enrollment: Enrollment) {
  const completed = enrollment.documents.filter(document => document.status !== 'missing').length
  return { completed, total: enrollment.documents.length }
}
