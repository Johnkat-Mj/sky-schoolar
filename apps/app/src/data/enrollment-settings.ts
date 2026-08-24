export interface AdmissionCriteria {
  id: string
  name: string
  description: string
  enabled: boolean
  required: boolean
  appliesTo: 'all' | 'new' | 'reenrollment' | 'special'
}

export interface EnrollmentFeeAssignment {
  id: string
  feeName: string
  appliesTo: 'all' | 'new' | 'reenrollment' | 'special'
  mandatory: boolean
  amount: number
  currency: string
  deadline: string
  waiveable: boolean
}

export const admissionCriteriaItems: AdmissionCriteria[] = [
  {
    id: 'ac-1',
    name: 'Certificat de naissance',
    description: 'Document officiel ou acte de naissance.',
    enabled: true,
    required: true,
    appliesTo: 'all',
  },
  {
    id: 'ac-2',
    name: 'Bulletins scolaires',
    description: 'Les deux derniers bulletins de notes.',
    enabled: true,
    required: true,
    appliesTo: 'reenrollment',
  },
  {
    id: 'ac-3',
    name: 'Certificat de transfert',
    description: 'Attestation de transfert de l\'école précédente.',
    enabled: true,
    required: true,
    appliesTo: 'special',
  },
  {
    id: 'ac-4',
    name: 'Photo passeport',
    description: 'Photo récente format passeport.',
    enabled: true,
    required: false,
    appliesTo: 'all',
  },
  {
    id: 'ac-5',
    name: 'Carnet de vaccination',
    description: 'Carnet de vaccination à jour.',
    enabled: false,
    required: false,
    appliesTo: 'new',
  },
  {
    id: 'ac-6',
    name: 'Attestation de fréquentation',
    description: 'Attestation prouvant la fréquentation de l\'école précédente.',
    enabled: true,
    required: true,
    appliesTo: 'special',
  },
  {
    id: 'ac-7',
    name: 'Relevé de notes officiel',
    description: 'Relevé de notes officiel de l\'établissement précédent.',
    enabled: true,
    required: false,
    appliesTo: 'special',
  },
]

export const enrollmentFeeAssignments: EnrollmentFeeAssignment[] = [
  {
    id: 'ef-1',
    feeName: 'Frais d\'inscription',
    appliesTo: 'new',
    mandatory: true,
    amount: 50,
    currency: 'USD',
    deadline: '30 sept. 2025',
    waiveable: false,
  },
  {
    id: 'ef-2',
    feeName: 'Frais de réinscription',
    appliesTo: 'reenrollment',
    mandatory: true,
    amount: 30,
    currency: 'USD',
    deadline: '30 sept. 2025',
    waiveable: false,
  },
  {
    id: 'ef-3',
    feeName: 'Frais de dossier spécial',
    appliesTo: 'special',
    mandatory: true,
    amount: 25,
    currency: 'USD',
    deadline: '30 sept. 2025',
    waiveable: true,
  },
  {
    id: 'ef-4',
    feeName: 'Minerval trimestriel',
    appliesTo: 'all',
    mandatory: true,
    amount: 120,
    currency: 'USD',
    deadline: '15 du mois',
    waiveable: false,
  },
  {
    id: 'ef-5',
    feeName: 'Assurance scolaire',
    appliesTo: 'all',
    mandatory: false,
    amount: 10,
    currency: 'USD',
    deadline: '30 nov. 2025',
    waiveable: true,
  },
]
