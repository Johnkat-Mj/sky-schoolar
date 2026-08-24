export type PublicEnrollmentType = 'INSCRIPTION' | 'REINSCRIPTION' | 'INSCRIPTION_SPECIALE'

export type EnrollmentFormData = {
  firstName: string
  lastName: string
  gender: string
  birthDate: string
  birthPlace: string
  matricule: string
  previousClass: string
  requestedClass: string
  reenrollmentCode: string
  previousSchool: string
  transferReason: string
  guardianName: string
  guardianRelation: string
  guardianPhone: string
  guardianEmail: string
  address: string
}

export const emptyEnrollmentForm: EnrollmentFormData = {
  firstName: '',
  lastName: '',
  gender: '',
  birthDate: '',
  birthPlace: '',
  matricule: '',
  previousClass: '',
  requestedClass: '',
  reenrollmentCode: '',
  previousSchool: '',
  transferReason: '',
  guardianName: '',
  guardianRelation: '',
  guardianPhone: '',
  guardianEmail: '',
  address: '',
}

export const enrollmentTypes = [
  {
    id: 'INSCRIPTION' as const,
    shortLabel: 'Nouvelle inscription',
    title: 'Mon enfant rejoint l’école',
    description: "Pour un enfant qui n’a jamais été inscrit dans notre établissement.",
    icon: 'ph--student',
    tone: 'primary',
    duration: 'Environ 8 min',
  },
  {
    id: 'REINSCRIPTION' as const,
    shortLabel: 'Réinscription',
    title: 'Mon enfant est déjà connu',
    description: "Pour poursuivre sa scolarité pendant la nouvelle année, même sans compte parent.",
    icon: 'ph--arrows-clockwise',
    tone: 'success',
    duration: 'Environ 4 min',
  },
  {
    id: 'INSCRIPTION_SPECIALE' as const,
    shortLabel: 'Transfert externe',
    title: 'Mon enfant vient d’une autre école',
    description: "Pour soumettre un dossier provenant d’un établissement externe.",
    icon: 'ph--buildings',
    tone: 'warning',
    duration: 'Environ 10 min',
  },
]

export const classOptions = [
  '1ère Maternelle',
  '2ème Maternelle',
  '3ème Maternelle',
  '1ère Primaire',
  '2ème Primaire',
  '3ème Primaire',
  '4ème Primaire',
  '5ème Primaire',
  '6ème Primaire',
  '7ème Secondaire',
  '8ème Secondaire',
  '1ère Humanités',
  '2ème Humanités',
  '3ème Humanités',
  '4ème Humanités',
]

export const requiredDocuments: Record<PublicEnrollmentType, string[]> = {
  INSCRIPTION: ['Acte de naissance', 'Photo passeport', 'Dernier bulletin disponible'],
  REINSCRIPTION: ['Dernier bulletin (optionnel)'],
  INSCRIPTION_SPECIALE: [
    'Dernier bulletin',
    'Attestation de fréquentation',
    'Certificat de transfert',
    'Acte de naissance',
  ],
}

export const trackingSteps = [
  {
    title: 'Dossier reçu',
    description: 'Votre demande a été enregistrée et transmise au secrétariat.',
    date: '13 juillet 2026 · 10:24',
    state: 'done' as const,
  },
  {
    title: 'Vérification administrative',
    description: 'L’identité, la classe demandée et les documents sont en cours de contrôle.',
    date: 'Délai habituel : 1 à 2 jours ouvrables',
    state: 'current' as const,
  },
  {
    title: 'Décision de l’école',
    description: 'Vous recevrez un SMS dès que le dossier sera validé ou à compléter.',
    date: 'À venir',
    state: 'upcoming' as const,
  },
]

export function enrollmentTypeLabel(type: PublicEnrollmentType) {
  return enrollmentTypes.find(item => item.id === type)?.shortLabel ?? 'Inscription'
}
