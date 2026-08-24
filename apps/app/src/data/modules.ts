import type { SidebarModule } from '@schoolar/ui/shell/sidebar-types'

export const modules: SidebarModule[] = [
  {
    id: 'dashboard',
    text: 'Accueil',
    name: 'dashboard',
    mainRoute: '/dashboard',
    icon: 'ph--squares-four',
    routes: [
      {
        title: 'Pilotage',
        routes: [
          {
            icon: 'ph--squares-four',
            id: 'dashboard-overview',
            text: "Vue d'ensemble",
            href: '/dashboard',
          },
          {
            icon: 'ph--clock-counter-clockwise',
            id: 'dashboard-activity',
            text: 'Activité récente',
            href: '/dashboard/activity',
            count: 18,
          },
          {
            icon: 'ph--warning-circle',
            id: 'dashboard-alerts',
            text: 'Alertes',
            href: '/dashboard/alerts',
            count: 7,
          },
        ],
      },
      {
        title: 'Accès rapides',
        routes: [
          {
            icon: 'ph--student',
            id: 'dashboard-students',
            text: 'Élèves actifs',
            href: '/students/active',
            count: 1284,
          },
          {
            icon: 'ph--receipt',
            id: 'dashboard-payments',
            text: 'Paiements du jour',
            href: '/paiement/today',
            count: 27,
          },
        ],
      },
    ],
  },
  {
    id: 'students',
    text: 'Élèves',
    name: 'students',
    mainRoute: '/students',
    icon: 'ph--student',
    routes: [
      {
        title: 'Vues',
        routes: [
          {
            icon: 'ph--users-three',
            id: 'students-all',
            text: 'Tous les élèves',
            href: '/students',
            count: 1284,
          },
          {
            icon: 'ph--check-circle',
            id: 'students-active',
            text: 'Actifs',
            href: '/students/active',
            count: 1241,
          },
          {
            icon: 'ph--warning',
            id: 'students-balance',
            text: 'Avec solde restant',
            href: '/students/balance',
            count: 143,
          },
          {
            icon: 'ph--user-minus',
            id: 'students-guardian',
            text: 'Sans parent lié',
            href: '/students/unlinked',
            count: 12,
          },
        ],
      },
      {
        title: 'Sections',
        routes: [
          {
            icon: 'ph--circle',
            id: 'students-kindergarten',
            text: 'Maternelle',
            href: '/students/sections/maternelle',
            count: 128,
          },
          {
            icon: 'ph--circle',
            id: 'students-primary',
            text: 'Primaire',
            href: '/students/sections/primaire',
            count: 620,
          },
          {
            icon: 'ph--circle',
            id: 'students-secondary',
            text: 'Secondaire',
            href: '/students/sections/secondaire',
            count: 536,
          },
        ],
      },
    ],
  },
  {
    id: 'enrollments',
    text: 'Inscriptions',
    name: 'enrollments',
    mainRoute: '/enrollments',
    icon: 'ph--files',
    routes: [
      {
        title: 'Traitement',
        routes: [
          {
            icon: 'ph--files',
            id: 'enrollments-all',
            text: 'Toutes les demandes',
            href: '/enrollments',
            count: 214,
          },
          {
            icon: 'ph--clock',
            id: 'enrollments-pending',
            text: 'En attente',
            href: '/enrollments/pending',
            count: 38,
          },
          {
            icon: 'ph--file-dashed',
            id: 'enrollments-incomplete',
            text: 'À compléter',
            href: '/enrollments/incomplete',
            count: 11,
          },
          {
            icon: 'ph--check-circle',
            id: 'enrollments-approved',
            text: 'Validées',
            href: '/enrollments/validated',
            count: 152,
          },
          {
            icon: 'ph--x-circle',
            id: 'enrollments-rejected',
            text: 'Rejetées',
            href: '/enrollments/rejected',
            count: 13,
          },
        ],
      },
      {
        title: 'Type de demande',
        routes: [
          {
            icon: 'ph--user-plus',
            id: 'enrollments-new',
            text: 'Inscriptions',
            href: '/enrollments/new',
          },
          {
            icon: 'ph--arrows-clockwise',
            id: 'enrollments-renewal',
            text: 'Réinscriptions',
            href: '/enrollments/reenrollment',
          },
          {
            icon: 'ph--arrow-square-in',
            id: 'enrollments-special',
            text: 'Inscriptions spéciales',
            href: '/enrollments/special',
          },
        ],
      },
    ],
  },
  {
    id: 'payments',
    text: 'Paiements',
    name: 'payments',
    mainRoute: '/paiement',
    icon: 'ph--receipt',
    routes: [
      {
        title: 'Vues',
        routes: [
          {
            icon: 'ph--tray',
            id: 'payments-all',
            text: 'Tous les paiements',
            href: '/paiement',
            count: 1036,
          },
          {
            icon: 'ph--plus-circle',
            id: 'payments-new',
            text: 'Nouveau paiement',
            href: '/paiement/new',
          },
          {
            icon: 'ph--sun',
            id: 'payments-today',
            text: "Aujourd'hui",
            href: '/paiement/today',
            count: 27,
          },
          {
            icon: 'ph--chart-pie-slice',
            id: 'payments-partial',
            text: 'Paiements partiels',
            href: '/paiement/partial',
            count: 84,
          },
          {
            icon: 'ph--prohibit',
            id: 'payments-cancelled',
            text: 'Annulés',
            href: '/paiement/canceled',
            count: 12,
          },
          {
            icon: 'ph--cloud-slash',
            id: 'payments-unsynced',
            text: 'Non synchronisés',
            href: '/paiement/unsynced',
            count: 3,
          },
        ],
      },
      {
        title: 'Modes',
        routes: [
          {
            icon: 'ph--money',
            id: 'payments-cash',
            text: 'Espèces',
            href: '/paiement?method=cash',
            count: 412,
          },
          {
            icon: 'ph--bank',
            id: 'payments-bank',
            text: 'Banque',
            href: '/paiement?method=bank',
            count: 287,
          },
          {
            icon: 'ph--device-mobile',
            id: 'payments-mobile',
            text: 'Mobile Money',
            href: '/paiement?method=mobile_money',
            count: 337,
          },
        ],
      },
    ],
  },
  {
    id: 'finance',
    text: 'Finance',
    name: 'finance',
    mainRoute: '/fees',
    icon: 'ph--wallet',
    routes: [
      {
        title: 'Frais & caisse',
        routes: [
          { icon: 'ph--tag', id: 'finance-fees', text: 'Frais scolaires', href: '/fees' },
          {
            icon: 'ph--cash-register',
            id: 'finance-cashbook',
            text: 'Mouvements financiers',
            href: '/cashbook',
          },
          {
            icon: 'ph--timer',
            id: 'finance-cash-sessions',
            text: 'Sessions de caisse',
            href: '/cashbook/sessions',
          },
          {
            icon: 'ph--bank',
            id: 'finance-accounts',
            text: 'Comptes financiers',
            href: '/cashbook/accounts',
          },
          {
            icon: 'ph--warning-circle',
            id: 'finance-overdue',
            text: 'Impayés',
            href: '/overdue',
            count: 143,
          },
          {
            icon: 'ph--calendar-plus',
            id: 'finance-derogations',
            text: 'Dérogations',
            href: '/derogations',
            count: 7,
          },
        ],
      },
    ],
  },
  {
    id: 'reports',
    text: 'Rapports',
    name: 'reports',
    mainRoute: '/reports',
    icon: 'ph--chart-bar',
    routes: [
      {
        title: 'Analyses',
        routes: [
          {
            icon: 'ph--chart-pie-slice',
            id: 'reports-overview',
            text: 'Vue d’ensemble',
            href: '/reports',
          },
          {
            icon: 'ph--receipt',
            id: 'reports-payments',
            text: 'Paiements',
            href: '/reports/payments',
          },
          {
            icon: 'ph--warning-circle',
            id: 'reports-overdue',
            text: 'Impayés',
            href: '/reports/overdue',
          },
          {
            icon: 'ph--users-three',
            id: 'reports-classes',
            text: 'Par classe',
            href: '/reports/classes',
          },
          {
            icon: 'ph--download-simple',
            id: 'reports-exports',
            text: 'Exports',
            href: '/reports/exports',
          },
        ],
      },
    ],
  },
  {
    id: 'administration',
    text: 'Administration',
    name: 'administration',
    mainRoute: '/academic',
    icon: 'ph--buildings',
    routes: [
      {
        title: 'Établissement',
        routes: [
          {
            icon: 'ph--tree-structure',
            id: 'admin-academic',
            text: "Vue d'ensemble",
            href: '/academic',
          },
          {
            icon: 'ph--stack',
            id: 'admin-sections',
            text: 'Sections',
            href: '/academic/sections',
          },
          {
            icon: 'ph--list-numbers',
            id: 'admin-levels',
            text: 'Niveaux',
            href: '/academic/levels',
          },
          {
            icon: 'ph--chalkboard-teacher',
            id: 'admin-classes',
            text: 'Classes',
            href: '/academic/classes',
          },
          {
            icon: 'ph--path',
            id: 'admin-options',
            text: 'Options & filières',
            href: '/academic/options',
          },
          {
            icon: 'ph--trend-up',
            id: 'admin-progression',
            text: 'Progression',
            href: '/academic/progression',
          },
          {
            icon: 'ph--calendar-dots',
            id: 'admin-years',
            text: 'Années scolaires',
            href: '/school-years',
          },
          {
            icon: 'ph--users',
            id: 'admin-guardians',
            text: 'Parents & tuteurs',
            href: '/guardians',
          },
          {
            icon: 'ph--identification-card',
            id: 'admin-staff',
            text: 'Staff',
            href: '/staff',
          },
          {
            icon: 'ph--chalkboard-teacher',
            id: 'admin-staff-teachers',
            text: 'Enseignants',
            href: '/staff/teachers',
          },
          { icon: 'ph--user-gear', id: 'admin-users', text: 'Utilisateurs', href: '/users' },
          {
            icon: 'ph--arrows-clockwise',
            id: 'admin-sync',
            text: 'Synchronisation',
            href: '/sync',
            count: 3,
          },
        ],
      },
    ],
  },
  {
    id: 'settings',
    text: 'Paramètres',
    name: 'settings',
    mainRoute: '/settings',
    icon: 'ph--gear',
    hidden: true,
    routes: [
      {
        title: 'Configuration',
        routes: [
          {
            icon: 'ph--buildings',
            id: 'settings-school',
            text: 'Informations école',
            href: '/settings',
          },
          {
            icon: 'ph--palette',
            id: 'settings-branding',
            text: 'Apparence & branding',
            href: '/settings/branding',
          },
          {
            icon: 'ph--receipt',
            id: 'settings-receipts',
            text: 'Reçus',
            href: '/settings/receipts',
          },
          {
            icon: 'ph--currency-dollar',
            id: 'settings-currencies',
            text: 'Devises',
            href: '/settings/currencies',
          },
          {
            icon: 'ph--wallet',
            id: 'settings-finance',
            text: 'Finances',
            href: '/settings/finance',
          },
          {
            icon: 'ph--users-three',
            id: 'settings-users',
            text: 'Utilisateurs',
            href: '/settings/users',
          },
          {
            icon: 'ph--identification-badge',
            id: 'settings-roles',
            text: 'Rôles',
            href: '/settings/roles',
          },
          {
            icon: 'ph--shield-check',
            id: 'settings-permissions',
            text: 'Permissions',
            href: '/settings/permissions',
          },
        ],
      },
    ],
  },
]
