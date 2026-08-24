export const systemPermissions = [
  ['settings', 'read', 'settings.read', 'Consulter les paramètres'],
  ['settings', 'update', 'settings.update', 'Modifier les paramètres'],
  ['users', 'read', 'users.read', 'Consulter les utilisateurs'],
  ['users', 'manage', 'users.manage', 'Gérer les utilisateurs'],
  ['roles', 'read', 'roles.read', 'Consulter les rôles'],
  ['roles', 'manage', 'roles.manage', 'Gérer les rôles et permissions'],
  ['academics', 'read', 'academics.read', 'Consulter la structure scolaire'],
  ['academics', 'manage', 'academics.manage', 'Gérer la structure scolaire'],
  ['staff', 'read', 'staff.read', 'Consulter le personnel'],
  ['staff', 'manage', 'staff.manage', 'Gérer le personnel'],
  ['students', 'read', 'students.read', 'Consulter les élèves'],
  ['students', 'manage', 'students.manage', 'Gérer les élèves'],
  ['finance', 'read', 'finance.read', 'Consulter les finances'],
  ['finance', 'manage', 'finance.manage', 'Gérer les finances'],
  ['cash', 'open', 'cash.open', 'Ouvrir et confirmer une session de caisse'],
  ['cash', 'close', 'cash.close', 'Clôturer une session de caisse'],
  ['payments', 'collect', 'payments.collect', 'Encaisser un paiement'],
  ['payments', 'void', 'payments.void', 'Annuler un paiement'],
  ['audit', 'read', 'audit.read', 'Consulter le journal d’audit'],
  ['reports', 'read', 'reports.read', 'Consulter les rapports'],
] as const

export type PermissionKey = (typeof systemPermissions)[number][2]
