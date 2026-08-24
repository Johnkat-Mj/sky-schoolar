export type CourseStatus = 'active' | 'inactive' | 'draft'

export interface Course {
  id: string
  name: string
  code: string
  subject: string
  subjectId: string
  categoryId: string
  level: string
  hoursPerWeek: number
  teacher: string
  status: CourseStatus
  classCount: number
  studentCount: number
}

export interface Subject {
  id: string
  name: string
  code: string
  categoryId: string
  categoryName: string
  courseCount: number
  description: string
  status: CourseStatus
  color: string
}

export interface SubjectCategory {
  id: string
  name: string
  code: string
  description: string
  subjectCount: number
  icon: string
  color: string
}

export interface CourseAssignment {
  id: string
  courseName: string
  subjectName: string
  className: string
  teacherName: string
  day: string
  startTime: string
  endTime: string
  room: string
}

export const subjectCategories: SubjectCategory[] = [
  {
    id: 'cat-langues',
    name: 'Langues',
    code: 'LANG',
    description: 'Français, anglais et langues nationales.',
    subjectCount: 3,
    icon: 'ph--translate',
    color: 'bg-info/10 text-info',
  },
  {
    id: 'cat-sciences',
    name: 'Sciences',
    code: 'SCI',
    description: 'Mathématiques, physique, chimie et sciences naturelles.',
    subjectCount: 4,
    icon: 'ph--flask',
    color: 'bg-success/10 text-success',
  },
  {
    id: 'cat-humaines',
    name: 'Sciences humaines',
    code: 'SH',
    description: 'Histoire, géographie, éducation civique.',
    subjectCount: 3,
    icon: 'ph--globe-hemisphere-west',
    color: 'bg-warning/10 text-warning',
  },
  {
    id: 'cat-tech',
    name: 'Technologie & Informatique',
    code: 'TECH',
    description: 'Informatique, programmation, systèmes.',
    subjectCount: 2,
    icon: 'ph--computer-tower',
    color: 'bg-primary/10 text-primary',
  },
  {
    id: 'cat-art',
    name: 'Arts & Sport',
    code: 'ART',
    description: 'Dessin, musique, éducation physique.',
    subjectCount: 3,
    icon: 'ph--palette',
    color: 'bg-destructive/10 text-destructive',
  },
]

export const subjects: Subject[] = [
  { id: 'sub-1', name: 'Français', code: 'FR', categoryId: 'cat-langues', categoryName: 'Langues', courseCount: 6, description: 'Lecture, grammaire, rédaction et littérature.', status: 'active', color: 'bg-info/10 text-info' },
  { id: 'sub-2', name: 'Anglais', code: 'EN', categoryId: 'cat-langues', categoryName: 'Langues', courseCount: 4, description: 'Anglais courant et communication.', status: 'active', color: 'bg-info/10 text-info' },
  { id: 'sub-3', name: 'Swahili', code: 'SW', categoryId: 'cat-langues', categoryName: 'Langues', courseCount: 2, description: 'Langue nationale et communication.', status: 'inactive', color: 'bg-info/10 text-info' },
  { id: 'sub-4', name: 'Mathématiques', code: 'MATH', categoryId: 'cat-sciences', categoryName: 'Sciences', courseCount: 6, description: 'Arithmétique, algèbre, géométrie.', status: 'active', color: 'bg-success/10 text-success' },
  { id: 'sub-5', name: 'Physique', code: 'PHY', categoryId: 'cat-sciences', categoryName: 'Sciences', courseCount: 3, description: 'Mécanique, thermodynamique, électricité.', status: 'active', color: 'bg-success/10 text-success' },
  { id: 'sub-6', name: 'Chimie', code: 'CHI', categoryId: 'cat-sciences', categoryName: 'Sciences', courseCount: 3, description: 'Réactions chimiques, liaisons, stoichiométrie.', status: 'active', color: 'bg-success/10 text-success' },
  { id: 'sub-7', name: 'Sciences naturelles', code: 'BIO', categoryId: 'cat-sciences', categoryName: 'Sciences', courseCount: 2, description: 'Biologie, écologie, santé.', status: 'active', color: 'bg-success/10 text-success' },
  { id: 'sub-8', name: 'Histoire', code: 'HIS', categoryId: 'cat-humaines', categoryName: 'Sciences humaines', courseCount: 3, description: 'Histoire de la RDC et du monde.', status: 'active', color: 'bg-warning/10 text-warning' },
  { id: 'sub-9', name: 'Géographie', code: 'GEO', categoryId: 'cat-humaines', categoryName: 'Sciences humaines', courseCount: 2, description: 'Géographie physique et humaine.', status: 'active', color: 'bg-warning/10 text-warning' },
  { id: 'sub-10', name: 'Éducation civique', code: 'CIV', categoryId: 'cat-humaines', categoryName: 'Sciences humaines', courseCount: 2, description: 'Citoyenneté et valeurs civiques.', status: 'active', color: 'bg-warning/10 text-warning' },
  { id: 'sub-11', name: 'Informatique', code: 'INFO', categoryId: 'cat-tech', categoryName: 'Technologie & Informatique', courseCount: 4, description: 'Programmation, systèmes, réseaux.', status: 'active', color: 'bg-primary/10 text-primary' },
  { id: 'sub-12', name: 'Technologie', code: 'TECH', categoryId: 'cat-tech', categoryName: 'Technologie & Informatique', courseCount: 2, description: 'Outils numériques et technologie.', status: 'active', color: 'bg-primary/10 text-primary' },
  { id: 'sub-13', name: 'Dessin', code: 'DES', categoryId: 'cat-art', categoryName: 'Arts & Sport', courseCount: 2, description: 'Expression artistique et technique.', status: 'active', color: 'bg-destructive/10 text-destructive' },
  { id: 'sub-14', name: 'Musique', code: 'MUS', categoryId: 'cat-art', categoryName: 'Arts & Sport', courseCount: 1, description: 'Chant, rythme et musique.', status: 'active', color: 'bg-destructive/10 text-destructive' },
  { id: 'sub-15', name: 'Éducation physique', code: 'EPS', categoryId: 'cat-art', categoryName: 'Arts & Sport', courseCount: 2, description: 'Sport, santé et bien-être.', status: 'active', color: 'bg-destructive/10 text-destructive' },
]

export const courses: Course[] = [
  { id: 'crs-1', name: 'Français - Primaire', code: 'FR-PRI', subject: 'Français', subjectId: 'sub-1', categoryId: 'cat-langues', level: 'Primaire', hoursPerWeek: 5, teacher: 'Grâce Kalala', status: 'active', classCount: 8, studentCount: 320 },
  { id: 'crs-2', name: 'Français - Secondaire', code: 'FR-SEC', subject: 'Français', subjectId: 'sub-1', categoryId: 'cat-langues', level: 'Secondaire', hoursPerWeek: 4, teacher: 'Agnès Musonda', status: 'active', classCount: 6, studentCount: 252 },
  { id: 'crs-3', name: 'Anglais - Secondaire', code: 'EN-SEC', subject: 'Anglais', subjectId: 'sub-2', categoryId: 'cat-langues', level: 'Secondaire', hoursPerWeek: 3, teacher: 'Jean-Pierre Kalaba', status: 'active', classCount: 6, studentCount: 252 },
  { id: 'crs-4', name: 'Mathématiques - Primaire', code: 'MATH-PRI', subject: 'Mathématiques', subjectId: 'sub-4', categoryId: 'cat-sciences', level: 'Primaire', hoursPerWeek: 5, teacher: 'David Mutombo', status: 'active', classCount: 8, studentCount: 320 },
  { id: 'crs-5', name: 'Mathématiques - Secondaire', code: 'MATH-SEC', subject: 'Mathématiques', subjectId: 'sub-4', categoryId: 'cat-sciences', level: 'Secondaire', hoursPerWeek: 4, teacher: 'Aimé Ilunga', status: 'active', classCount: 6, studentCount: 252 },
  { id: 'crs-6', name: 'Physique-Chimie', code: 'PHY-CHI', subject: 'Physique', subjectId: 'sub-5', categoryId: 'cat-sciences', level: 'Secondaire', hoursPerWeek: 3, teacher: 'Alain Tshibanda', status: 'active', classCount: 4, studentCount: 168 },
  { id: 'crs-7', name: 'Informatique - Programmation', code: 'INFO-PRG', subject: 'Informatique', subjectId: 'sub-11', categoryId: 'cat-tech', level: 'Humanités', hoursPerWeek: 4, teacher: 'Fabrice Nkongolo', status: 'active', classCount: 4, studentCount: 99 },
  { id: 'crs-8', name: 'Informatique - Systèmes', code: 'INFO-SYS', subject: 'Informatique', subjectId: 'sub-11', categoryId: 'cat-tech', level: 'Humanités', hoursPerWeek: 3, teacher: 'Didier Mwamba', status: 'active', classCount: 4, studentCount: 99 },
  { id: 'crs-9', name: 'Histoire-Géographie', code: 'HIS-GEO', subject: 'Histoire', subjectId: 'sub-8', categoryId: 'cat-humaines', level: 'Secondaire', hoursPerWeek: 3, teacher: 'Pauline Kasongo', status: 'active', classCount: 6, studentCount: 252 },
  { id: 'crs-10', name: 'Éducation physique', code: 'EPS', subject: 'Éducation physique', subjectId: 'sub-15', categoryId: 'cat-art', level: 'Tous', hoursPerWeek: 2, teacher: 'Joseph Manda', status: 'active', classCount: 10, studentCount: 420 },
]

export const courseAssignments: CourseAssignment[] = [
  { id: 'ca-1', courseName: 'Français - Primaire', subjectName: 'Français', className: '1ère Primaire A', teacherName: 'Grâce Kalala', day: 'Lundi', startTime: '07:00', endTime: '07:50', room: 'P-01' },
  { id: 'ca-2', courseName: 'Mathématiques - Primaire', subjectName: 'Mathématiques', className: '1ère Primaire A', teacherName: 'David Mutombo', day: 'Lundi', startTime: '07:55', endTime: '08:45', room: 'P-01' },
  { id: 'ca-3', courseName: 'Informatique - Programmation', subjectName: 'Informatique', className: '1ère Informatique', teacherName: 'Fabrice Nkongolo', day: 'Mardi', startTime: '09:00', endTime: '09:50', room: 'INFO-01' },
  { id: 'ca-4', courseName: 'Physique-Chimie', subjectName: 'Physique', className: '7ème A', teacherName: 'Alain Tshibanda', day: 'Mercredi', startTime: '11:00', endTime: '11:50', room: 'SCI-01' },
  { id: 'ca-5', courseName: 'Anglais - Secondaire', subjectName: 'Anglais', className: '8ème A', teacherName: 'Jean-Pierre Kalaba', day: 'Jeudi', startTime: '09:55', endTime: '10:45', room: 'S-03' },
  { id: 'ca-6', courseName: 'Histoire-Géographie', subjectName: 'Histoire', className: '7ème B', teacherName: 'Pauline Kasongo', day: 'Vendredi', startTime: '13:30', endTime: '14:20', room: 'S-02' },
  { id: 'ca-7', courseName: 'Éducation physique', subjectName: 'Éducation physique', className: '1ère Primaire A', teacherName: 'Joseph Manda', day: 'Samedi', startTime: '07:00', endTime: '07:50', room: 'Terrain' },
  { id: 'ca-8', courseName: 'Informatique - Systèmes', subjectName: 'Informatique', className: '3ème Informatique', teacherName: 'Didier Mwamba', day: 'Mardi', startTime: '11:00', endTime: '11:50', room: 'INFO-02' },
]

export const communicationMessages = [
  {
    id: 'msg-1',
    subject: 'Réunion parents-professeurs',
    recipient: 'Tous les parents',
    channel: 'email',
    sentDate: '15 juil. 2026',
    status: 'sent' as const,
    readCount: 342,
    totalRecipients: 872,
    preview: 'Nous vous invitons à la réunion parents-professeurs prévue le 20 juillet...',
  },
  {
    id: 'msg-2',
    subject: 'Frais de rentrée 2026-2027',
    recipient: 'Tous les parents',
    channel: 'sms',
    sentDate: '10 juil. 2026',
    status: 'sent' as const,
    readCount: 0,
    totalRecipients: 872,
    preview: 'Les frais de rentrée pour l\'année 2026-2027 sont désormais disponibles...',
  },
  {
    id: 'msg-3',
    subject: 'Rappel paiement minerval',
    recipient: 'Parents avec solde impayé',
    channel: 'email',
    sentDate: '8 juil. 2026',
    status: 'sent' as const,
    readCount: 156,
    totalRecipients: 234,
    preview: 'Nous vous rappelons que votre solde reste impayé. Merci de régulariser...',
  },
  {
    id: 'msg-4',
    subject: 'Vacances de fin de trimestre',
    recipient: 'Tous les parents',
    channel: 'sms',
    sentDate: '5 juil. 2026',
    status: 'draft' as const,
    readCount: 0,
    totalRecipients: 872,
    preview: 'Les vacances de fin de trimestre commenceront le 15 juillet...',
  },
  {
    id: 'msg-5',
    subject: 'Inscriptions 2026-2027 ouvertes',
    recipient: 'Tous les parents',
    channel: 'email',
    sentDate: '1 juin 2026',
    status: 'sent' as const,
    readCount: 520,
    totalRecipients: 872,
    preview: 'Les inscriptions pour l\'année scolaire 2026-2027 sont désormais ouvertes...',
  },
]
