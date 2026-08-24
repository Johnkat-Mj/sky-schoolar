export interface GuardianStudent {
  id: string
  matricule: string
  firstName: string
  lastName: string
  relation: string
  isPrimary: boolean
}
export interface Guardian {
  id: string
  userId: string | null
  fullName: string
  phone: string | null
  email: string | null
  address: string | null
  preferredChannel: 'whatsapp' | 'sms' | 'email'
  notes: string | null
  students: GuardianStudent[]
}
