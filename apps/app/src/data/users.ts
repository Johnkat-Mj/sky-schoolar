export type StaffUserStatus = 'active' | 'invited' | 'suspended'

export interface StaffUser {
  id: string
  name: string
  initials: string
  email: string
  phone: string
  roleId: string
  roleName: string
  status: StaffUserStatus
  lastActivity: string
  joinedAt: string
  twoFactorEnabled: boolean
  accessScope: string
}

export interface PermissionItem {
  id: string
  label: string
}

export interface PermissionGroup {
  id: string
  label: string
  icon: string
  permissions: PermissionItem[]
}

export interface SchoolRole {
  id: string
  name: string
  description: string
  color: 'primary' | 'success' | 'info' | 'warning' | 'neutral'
  system: boolean
  memberCount: number
  permissions: string[]
}

export const permissionGroups: PermissionGroup[] = [
  {
    id: 'students',
    label: 'Élèves & inscriptions',
    icon: 'ph--student',
    permissions: [
      { id: 'student.read', label: 'Consulter les élèves' },
      { id: 'student.write', label: 'Modifier les dossiers' },
      { id: 'enrollment.manage', label: 'Traiter les inscriptions' },
    ],
  },
  {
    id: 'finance',
    label: 'Finances',
    icon: 'ph--wallet',
    permissions: [
      { id: 'payment.read', label: 'Consulter les paiements' },
      { id: 'payment.create', label: 'Encaisser un paiement' },
      { id: 'finance.manage', label: 'Gérer frais et caisse' },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    icon: 'ph--buildings',
    permissions: [
      { id: 'academic.manage', label: 'Gérer la structure' },
      { id: 'guardian.manage', label: 'Gérer les parents' },
      { id: 'user.manage', label: 'Gérer les utilisateurs' },
    ],
  },
  {
    id: 'reports',
    label: 'Rapports & audit',
    icon: 'ph--chart-bar',
    permissions: [
      { id: 'report.read', label: 'Consulter les rapports' },
      { id: 'report.export', label: 'Exporter les données' },
      { id: 'audit.read', label: 'Consulter le journal' },
    ],
  },
]

export const schoolRoles: SchoolRole[] = [
  {
    id: 'role-admin',
    name: 'Administrateur',
    description: 'Accès complet à la configuration et aux opérations de l’école.',
    color: 'primary',
    system: true,
    memberCount: 2,
    permissions: permissionGroups.flatMap(group => group.permissions.map(item => item.id)),
  },
  {
    id: 'role-secretary',
    name: 'Secrétaire',
    description: 'Élèves, inscriptions, parents et documents scolaires.',
    color: 'info',
    system: false,
    memberCount: 3,
    permissions: [
      'student.read',
      'student.write',
      'enrollment.manage',
      'guardian.manage',
      'report.read',
    ],
  },
  {
    id: 'role-cashier',
    name: 'Caissier',
    description: 'Encaissements, reçus et consultation limitée de la caisse.',
    color: 'success',
    system: false,
    memberCount: 2,
    permissions: ['student.read', 'payment.read', 'payment.create', 'report.read'],
  },
  {
    id: 'role-accountant',
    name: 'Comptable',
    description: 'Supervision financière, clôtures, exports et rapports.',
    color: 'warning',
    system: false,
    memberCount: 1,
    permissions: [
      'student.read',
      'payment.read',
      'finance.manage',
      'report.read',
      'report.export',
      'audit.read',
    ],
  },
]

export const staffUsers: StaffUser[] = [
  {
    id: 'usr-001',
    name: 'Grâce Kabeya',
    initials: 'GK',
    email: 'grace.kabeya@lalumiere.cd',
    phone: '+243 997 401 022',
    roleId: 'role-admin',
    roleName: 'Administrateur',
    status: 'active',
    lastActivity: 'En ligne',
    joinedAt: '12 août 2024',
    twoFactorEnabled: true,
    accessScope: 'Toutes les sections',
  },
  {
    id: 'usr-002',
    name: 'Patrick Mwepu',
    initials: 'PM',
    email: 'patrick.mwepu@lalumiere.cd',
    phone: '+243 812 730 904',
    roleId: 'role-admin',
    roleName: 'Administrateur',
    status: 'active',
    lastActivity: 'Aujourd’hui, 07:58',
    joinedAt: '12 août 2024',
    twoFactorEnabled: true,
    accessScope: 'Toutes les sections',
  },
  {
    id: 'usr-003',
    name: 'Agnès Musonda',
    initials: 'AM',
    email: 'agnes.musonda@lalumiere.cd',
    phone: '+243 971 504 288',
    roleId: 'role-secretary',
    roleName: 'Secrétaire',
    status: 'active',
    lastActivity: 'Aujourd’hui, 08:31',
    joinedAt: '3 septembre 2024',
    twoFactorEnabled: false,
    accessScope: 'Primaire et Secondaire',
  },
  {
    id: 'usr-004',
    name: 'Jean-Pierre Kalaba',
    initials: 'JK',
    email: 'jp.kalaba@lalumiere.cd',
    phone: '+243 999 038 122',
    roleId: 'role-secretary',
    roleName: 'Secrétaire',
    status: 'active',
    lastActivity: 'Hier, 16:02',
    joinedAt: '14 octobre 2024',
    twoFactorEnabled: false,
    accessScope: 'Maternelle',
  },
  {
    id: 'usr-005',
    name: 'Clarisse Banza',
    initials: 'CB',
    email: 'clarisse.banza@lalumiere.cd',
    phone: '+243 992 114 650',
    roleId: 'role-cashier',
    roleName: 'Caissier',
    status: 'active',
    lastActivity: 'Aujourd’hui, 09:05',
    joinedAt: '6 janvier 2025',
    twoFactorEnabled: true,
    accessScope: 'Finances · Toutes sections',
  },
  {
    id: 'usr-006',
    name: 'Michel Kitenge',
    initials: 'MK',
    email: 'michel.kitenge@lalumiere.cd',
    phone: '+243 823 870 411',
    roleId: 'role-cashier',
    roleName: 'Caissier',
    status: 'suspended',
    lastActivity: '2 juillet 2026, 12:44',
    joinedAt: '8 septembre 2025',
    twoFactorEnabled: false,
    accessScope: 'Finances · Toutes sections',
  },
  {
    id: 'usr-007',
    name: 'Monique Lunda',
    initials: 'ML',
    email: 'monique.lunda@lalumiere.cd',
    phone: '+243 975 602 319',
    roleId: 'role-accountant',
    roleName: 'Comptable',
    status: 'active',
    lastActivity: 'Hier, 18:20',
    joinedAt: '20 août 2024',
    twoFactorEnabled: true,
    accessScope: 'Finances · Toutes sections',
  },
  {
    id: 'usr-008',
    name: 'David Mulumba',
    initials: 'DM',
    email: 'david.mulumba@lalumiere.cd',
    phone: '+243 814 229 803',
    roleId: 'role-secretary',
    roleName: 'Secrétaire',
    status: 'invited',
    lastActivity: 'Invitation envoyée le 11 juil.',
    joinedAt: '11 juillet 2026',
    twoFactorEnabled: false,
    accessScope: 'Secondaire',
  },
]
