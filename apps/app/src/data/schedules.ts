export type ScheduleConfigStatus = 'active' | 'draft'

export interface ScheduleConfig {
  id: string
  name: string
  description: string
  periodStart: string
  periodEnd: string
  slotDuration: number
  breaksPerDay: number
  status: ScheduleConfigStatus
  classCount: number
  teacherCount: number
}

export interface TimeSlot {
  id: string
  label: string
  startTime: string
  endTime: string
  duration: number
  type: 'lesson' | 'break' | 'lunch'
}

export interface PrimaryScheduleEntry {
  id: string
  className: string
  sectionName: string
  monday: string[]
  tuesday: string[]
  wednesday: string[]
  thursday: string[]
  friday: string[]
  saturday: string[]
}

export interface TeacherScheduleEntry {
  id: string
  teacherName: string
  subject: string
  classes: string[]
  totalHours: number
  monday: string[]
  tuesday: string[]
  wednesday: string[]
  thursday: string[]
  friday: string[]
  saturday: string[]
}

export const scheduleConfigs: ScheduleConfig[] = [
  {
    id: 'cfg-1',
    name: 'Horaire standard 2025-2026',
    description: 'Configuration principale pour l\'année scolaire en cours.',
    periodStart: '1 sept. 2025',
    periodEnd: '2 juil. 2026',
    slotDuration: 50,
    breaksPerDay: 2,
    status: 'active',
    classCount: 25,
    teacherCount: 18,
  },
  {
    id: 'cfg-2',
    name: 'Horaire maternelle',
    description: 'Horaires adaptés pour les classes de maternelle (créneaux réduits).',
    periodStart: '1 sept. 2025',
    periodEnd: '2 juil. 2026',
    slotDuration: 35,
    breaksPerDay: 3,
    status: 'active',
    classCount: 3,
    teacherCount: 3,
  },
  {
    id: 'cfg-3',
    name: 'Horaire secondaire humanités',
    description: 'Horaires avec options pour les classes d\'humanités.',
    periodStart: '1 sept. 2025',
    periodEnd: '2 juil. 2026',
    slotDuration: 55,
    breaksPerDay: 2,
    status: 'draft',
    classCount: 8,
    teacherCount: 12,
  },
]

export const defaultTimeSlots: TimeSlot[] = [
  { id: 'ts-1', label: '1ère heure', startTime: '07:00', endTime: '07:50', duration: 50, type: 'lesson' },
  { id: 'ts-2', label: '2ème heure', startTime: '07:55', endTime: '08:45', duration: 50, type: 'lesson' },
  { id: 'ts-3', label: 'Pause', startTime: '08:45', endTime: '09:00', duration: 15, type: 'break' },
  { id: 'ts-4', label: '3ème heure', startTime: '09:00', endTime: '09:50', duration: 50, type: 'lesson' },
  { id: 'ts-5', label: '4ème heure', startTime: '09:55', endTime: '10:45', duration: 50, type: 'lesson' },
  { id: 'ts-6', label: 'Récréation', startTime: '10:45', endTime: '11:00', duration: 15, type: 'break' },
  { id: 'ts-7', label: '5ème heure', startTime: '11:00', endTime: '11:50', duration: 50, type: 'lesson' },
  { id: 'ts-8', label: '6ème heure', startTime: '11:55', endTime: '12:45', duration: 50, type: 'lesson' },
  { id: 'ts-9', label: 'Déjeuner', startTime: '12:45', endTime: '13:30', duration: 45, type: 'lunch' },
  { id: 'ts-10', label: '7ème heure', startTime: '13:30', endTime: '14:20', duration: 50, type: 'lesson' },
  { id: 'ts-11', label: '8ème heure', startTime: '14:25', endTime: '15:15', duration: 50, type: 'lesson' },
]

export const primaryScheduleEntries: PrimaryScheduleEntry[] = [
  {
    id: 'ps-1',
    className: '1ère Maternelle A',
    sectionName: 'Maternelle',
    monday: ['Éveil', 'Psychomotricité', 'Dessin', 'Chant'],
    tuesday: ['Éveil', 'Comptine', 'Jardinage', 'Dessin'],
    wednesday: ['Éveil', 'Psychomotricité', 'Dessin', 'Chant'],
    thursday: ['Éveil', 'Comptine', 'Jardinage', 'Dessin'],
    friday: ['Éveil', 'Psychomotricité', 'Dessin', 'Chant'],
    saturday: ['Éveil', 'Comptine', 'Récréation'],
  },
  {
    id: 'ps-2',
    className: '1ère Primaire A',
    sectionName: 'Primaire',
    monday: ['Français', 'Mathématiques', 'Éveil', 'Dessin'],
    tuesday: ['Français', 'Mathématiques', 'Éveil', 'Chant'],
    wednesday: ['Français', 'Mathématiques', 'Éveil', 'Dessin'],
    thursday: ['Français', 'Mathématiques', 'Éveil', 'Chant'],
    friday: ['Français', 'Mathématiques', 'Éveil', 'Dessin'],
    saturday: ['Français', 'Mathématiques', 'Éveil'],
  },
  {
    id: 'ps-3',
    className: '3ème Primaire A',
    sectionName: 'Primaire',
    monday: ['Français', 'Mathématiques', 'Science', 'Histoire-Géo'],
    tuesday: ['Français', 'Mathématiques', 'Anglais', 'EPS'],
    wednesday: ['Français', 'Mathématiques', 'Science', 'Dessin'],
    thursday: ['Français', 'Mathématiques', 'Anglais', 'Musique'],
    friday: ['Français', 'Mathématiques', 'Science', 'Histoire-Géo'],
    saturday: ['Français', 'Mathématiques', 'Récréation'],
  },
]

export const teacherScheduleEntries: TeacherScheduleEntry[] = [
  {
    id: 'ts-1',
    teacherName: 'Grâce Kalala',
    subject: 'Français',
    classes: ['1ère Primaire A', '1ère Primaire B'],
    totalHours: 12,
    monday: ['1ère Pri A - Français', '1ère Pri B - Français'],
    tuesday: ['1ère Pri A - Français'],
    wednesday: ['1ère Pri A - Français', '1ère Pri B - Français'],
    thursday: ['1ère Pri A - Français'],
    friday: ['1ère Pri A - Français', '1ère Pri B - Français'],
    saturday: [],
  },
  {
    id: 'ts-2',
    teacherName: 'David Mutombo',
    subject: 'Mathématiques',
    classes: ['1ère Primaire A', '2ème Primaire A'],
    totalHours: 14,
    monday: ['1ère Pri A - Maths', '2ème Pri A - Maths'],
    tuesday: ['1ère Pri A - Maths', '2ème Pri A - Maths'],
    wednesday: ['1ère Pri A - Maths'],
    thursday: ['2ème Pri A - Maths', '1ère Pri A - Maths'],
    friday: ['1ère Pri A - Maths', '2ème Pri A - Maths'],
    saturday: ['2ème Pri A - Maths'],
  },
  {
    id: 'ts-3',
    teacherName: 'Fabrice Nkongolo',
    subject: 'Informatique',
    classes: ['1ère Informatique', '3ème Informatique'],
    totalHours: 10,
    monday: ['1ère Info - Prog'],
    tuesday: ['3ème Info - Systèmes', '1ère Info - Prog'],
    wednesday: ['1ère Info - Réseaux'],
    thursday: ['3ème Info - Prog', '1ère Info - Systèmes'],
    friday: ['3ème Info - Réseaux'],
    saturday: [],
  },
  {
    id: 'ts-4',
    teacherName: 'Rachel Ilunga',
    subject: 'Pédagogie',
    classes: ['1ère Pédagogie', '2ème Pédagogie'],
    totalHours: 10,
    monday: ['1ère Pédagogie - Didactique'],
    tuesday: ['2ème Pédagogie - Méthodologie'],
    wednesday: ['1ère Pédagogie - Didactique', '2ème Pédagogie - Méthodologie'],
    thursday: ['1ère Pédagogie - Pratique'],
    friday: ['2ème Pédagogie - Pratique'],
    saturday: [],
  },
]
