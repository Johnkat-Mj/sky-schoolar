export type StaffKind = 'teacher' | 'administrative' | 'finance' | 'support'
export type StaffStatus = 'active' | 'on_leave' | 'inactive'

export interface StaffAssignment {
  id: string
  label: string
  scope: string
  startDate: string
}

export interface StaffMember {
  id: string
  name: string
  kind: StaffKind
  functionTitle: string
  phone: string
  email: string
  status: StaffStatus
  userAccount?: string
  hireDate: string
  assignments: StaffAssignment[]
}

export const staffMembers: StaffMember[] = [
  {
    id: 'staff-tea-001',
    name: 'Mireille Tshomba',
    kind: 'teacher',
    functionTitle: 'Titulaire 1re Primaire A',
    phone: '+243 812 450 701',
    email: 'mireille.tshomba@skyschoolar.test',
    status: 'active',
    userAccount: 'm.tshomba',
    hireDate: '1 septembre 2022',
    assignments: [
      { id: 'ass-1', label: 'Francais', scope: '1re Primaire A', startDate: 'Septembre 2025' },
      { id: 'ass-2', label: 'Eveil', scope: '1re Primaire A', startDate: 'Septembre 2025' },
    ],
  },
  {
    id: 'staff-fin-001',
    name: 'Grace Kabeya',
    kind: 'finance',
    functionTitle: 'Caissiere principale',
    phone: '+243 999 440 118',
    email: 'grace.kabeya@skyschoolar.test',
    status: 'active',
    userAccount: 'g.kabeya',
    hireDate: '15 aout 2021',
    assignments: [
      { id: 'ass-3', label: 'Caisse principale', scope: 'Paiements et recus', startDate: 'Juillet 2026' },
    ],
  },
  {
    id: 'staff-adm-001',
    name: 'Jean Mukendi',
    kind: 'administrative',
    functionTitle: 'Directeur administratif',
    phone: '+243 810 300 220',
    email: 'jean.mukendi@skyschoolar.test',
    status: 'active',
    userAccount: 'j.mukendi',
    hireDate: '10 janvier 2020',
    assignments: [
      { id: 'ass-4', label: 'Administration', scope: 'Toutes sections', startDate: 'Janvier 2020' },
    ],
  },
  {
    id: 'staff-sup-001',
    name: 'Noella Kalala',
    kind: 'support',
    functionTitle: 'Accueil parents',
    phone: '+243 972 800 117',
    email: 'noella.kalala@skyschoolar.test',
    status: 'on_leave',
    hireDate: '4 avril 2024',
    assignments: [
      { id: 'ass-5', label: 'Reception', scope: 'Portail parents', startDate: 'Mai 2025' },
    ],
  },
]
