export type PaymentStatus = 'validated' | 'partial' | 'cancelled' | 'pending_sync'
export type PaymentMethod = 'Espèces' | 'Banque' | 'Mobile Money'
export type PaymentCurrency = 'USD' | 'CDF'
export type PaymentSyncStatus = 'synced' | 'pending' | 'error'

export interface PaymentAllocation {
  id: string
  fee: string
  period: string
  dueAmount: number
  appliedAmount: number
  remainingAmount: number
}

export interface PaymentTender {
  id: string
  currency: PaymentCurrency
  receivedAmount: number
  exchangeRate: number
  convertedAmount: number
}

export interface PaymentTimelineEntry {
  id: string
  title: string
  detail: string
  date: string
  tone: 'success' | 'warning' | 'danger' | 'info'
}

export interface Payment {
  id: string
  receipt: string
  student: string
  matricule: string
  className: string
  guardian: string
  guardianPhone: string
  date: string
  time: string
  amount: number
  currency: PaymentCurrency
  receivedAmount: number
  changeAmount: number
  method: PaymentMethod
  account: string
  reference?: string
  status: PaymentStatus
  syncStatus: PaymentSyncStatus
  createdBy: string
  device: string
  allocations: PaymentAllocation[]
  tenders: PaymentTender[]
  timeline: PaymentTimelineEntry[]
  voidReason?: string
}

interface PaymentSeed {
  receipt: string
  student: string
  matricule: string
  className: string
  guardian: string
  phone: string
  amount: number
  currency?: PaymentCurrency
  method: PaymentMethod
  status: PaymentStatus
  fee: string
  secondFee?: string
  account?: string
  reference?: string
  syncStatus?: PaymentSyncStatus
}

const seeds: PaymentSeed[] = [
  {
    receipt: 'REC-2026-0041',
    student: 'Grace Kabongo',
    matricule: 'EL-0001',
    className: '1ère Primaire A',
    guardian: 'Patrick Kabongo',
    phone: '+243 812 440 118',
    amount: 120,
    method: 'Mobile Money',
    status: 'partial',
    fee: 'Minerval',
    secondFee: 'Frais mensuels',
    account: 'M-Pesa École',
    reference: 'MP2607081842',
  },
  {
    receipt: 'REC-2026-0042',
    student: 'Emmanuel Mbuyi',
    matricule: 'EL-0087',
    className: '6ème Primaire B',
    guardian: 'Jeanne Mbuyi',
    phone: '+243 998 214 630',
    amount: 45,
    method: 'Espèces',
    status: 'validated',
    fee: 'Frais mensuels',
  },
  {
    receipt: 'REC-2026-0043',
    student: 'Aline Tshibanda',
    matricule: 'EL-0122',
    className: '3ème Secondaire',
    guardian: 'Alain Tshibanda',
    phone: '+243 819 035 714',
    amount: 250,
    method: 'Banque',
    status: 'validated',
    fee: 'Inscription',
    account: 'Rawbank USD',
    reference: 'VIR-862914',
  },
  {
    receipt: 'REC-2026-0044',
    student: 'Joseph Lumumba',
    matricule: 'EL-0203',
    className: 'Maternelle 2',
    guardian: 'Chantal Lumumba',
    phone: '+243 970 112 804',
    amount: 90,
    method: 'Mobile Money',
    status: 'pending_sync',
    fee: 'Minerval',
    account: 'Airtel Money',
    reference: 'AM-445091',
    syncStatus: 'pending',
  },
  {
    receipt: 'REC-2026-0045',
    student: 'Marie Kasongo',
    matricule: 'EL-0311',
    className: '2ème Primaire C',
    guardian: 'Moïse Kasongo',
    phone: '+243 821 673 022',
    amount: 45,
    method: 'Espèces',
    status: 'validated',
    fee: 'Frais mensuels',
  },
  {
    receipt: 'REC-2026-0046',
    student: 'David Ilunga',
    matricule: 'EL-0044',
    className: '5ème Secondaire',
    guardian: 'Rachel Ilunga',
    phone: '+243 999 514 282',
    amount: 180,
    method: 'Banque',
    status: 'partial',
    fee: 'Minerval',
    secondFee: 'Laboratoire',
    account: 'Rawbank USD',
    reference: 'VIR-862977',
  },
  {
    receipt: 'REC-2026-0047',
    student: 'Sarah Mukendi',
    matricule: 'EL-0158',
    className: '4ème Primaire A',
    guardian: 'Cédric Mukendi',
    phone: '+243 815 402 718',
    amount: 45,
    method: 'Mobile Money',
    status: 'cancelled',
    fee: 'Frais mensuels',
    account: 'M-Pesa École',
    reference: 'MP2607070921',
  },
  {
    receipt: 'REC-2026-0048',
    student: 'Patrick Ngoy',
    matricule: 'EL-0092',
    className: '1ère Secondaire',
    guardian: 'Diane Ngoy',
    phone: '+243 977 144 539',
    amount: 220,
    method: 'Banque',
    status: 'validated',
    fee: 'Inscription',
    account: 'Equity BCDC USD',
    reference: 'DEP-119284',
  },
  {
    receipt: 'REC-2026-0049',
    student: 'Esther Bakala',
    matricule: 'EL-0177',
    className: '6ème Primaire A',
    guardian: 'Jean Bakala',
    phone: '+243 810 093 445',
    amount: 150,
    method: 'Espèces',
    status: 'partial',
    fee: 'Minerval',
    secondFee: 'Transport',
  },
  {
    receipt: 'REC-2026-0050',
    student: 'Michel Kabila',
    matricule: 'EL-0231',
    className: 'Maternelle 3',
    guardian: 'Clarisse Kabila',
    phone: '+243 995 743 610',
    amount: 112500,
    currency: 'CDF',
    method: 'Mobile Money',
    status: 'validated',
    fee: 'Frais mensuels',
    account: 'Orange Money',
    reference: 'OM-718045',
  },
  {
    receipt: 'REC-2026-0051',
    student: 'Christelle Manda',
    matricule: 'EL-0018',
    className: '2ème Secondaire',
    guardian: 'Félix Manda',
    phone: '+243 812 061 731',
    amount: 165,
    method: 'Banque',
    status: 'validated',
    fee: 'Minerval',
    account: 'Rawbank USD',
    reference: 'VIR-863002',
  },
  {
    receipt: 'REC-2026-0052',
    student: 'Benjamin Kalala',
    matricule: 'EL-0264',
    className: '3ème Primaire B',
    guardian: 'Noëlla Kalala',
    phone: '+243 972 800 117',
    amount: 45,
    method: 'Espèces',
    status: 'partial',
    fee: 'Frais mensuels',
  },
]

const dates = [
  '8 juil. 2026',
  '8 juil. 2026',
  '8 juil. 2026',
  '7 juil. 2026',
  '7 juil. 2026',
  '7 juil. 2026',
  '6 juil. 2026',
  '6 juil. 2026',
  '5 juil. 2026',
  '5 juil. 2026',
  '4 juil. 2026',
  '4 juil. 2026',
]

export const payments: Payment[] = seeds.map((seed, index) => {
  const currency = seed.currency ?? 'USD'
  const baseAmount = currency === 'CDF' ? seed.amount / 2500 : seed.amount
  const firstApplied = seed.secondFee ? Math.round(baseAmount * 0.75 * 100) / 100 : baseAmount
  const secondApplied = Math.round((baseAmount - firstApplied) * 100) / 100
  const time = `${String(8 + (index % 8)).padStart(2, '0')}:${String((index * 7) % 60).padStart(2, '0')}`
  const syncStatus = seed.syncStatus ?? 'synced'
  const allocations: PaymentAllocation[] = [
    {
      id: `${index + 1}-a`,
      fee: seed.fee,
      period: seed.fee === 'Frais mensuels' ? 'Juillet 2026' : 'Année 2026–2027',
      dueAmount: Math.max(
        firstApplied,
        seed.status === 'partial' ? firstApplied + 40 : firstApplied,
      ),
      appliedAmount: firstApplied,
      remainingAmount: seed.status === 'partial' ? 40 : 0,
    },
    ...(seed.secondFee
      ? [
          {
            id: `${index + 1}-b`,
            fee: seed.secondFee,
            period: 'Année 2026–2027',
            dueAmount: secondApplied + (seed.status === 'partial' ? 20 : 0),
            appliedAmount: secondApplied,
            remainingAmount: seed.status === 'partial' ? 20 : 0,
          },
        ]
      : []),
  ]

  return {
    id: String(index + 1),
    receipt: seed.receipt,
    student: seed.student,
    matricule: seed.matricule,
    className: seed.className,
    guardian: seed.guardian,
    guardianPhone: seed.phone,
    date: dates[index] ?? '4 juil. 2026',
    time,
    amount: baseAmount,
    currency,
    receivedAmount: seed.amount,
    changeAmount: seed.method === 'Espèces' && index === 1 ? 5 : 0,
    method: seed.method,
    account:
      seed.account ?? (currency === 'CDF' ? 'Caisse principale CDF' : 'Caisse principale USD'),
    reference: seed.reference,
    status: seed.status,
    syncStatus,
    createdBy:
      index % 3 === 0 ? 'Jean Mukendi' : index % 3 === 1 ? 'Sophie Kalonji' : 'Patrick Ilunga',
    device: syncStatus === 'pending' ? 'Caisse-02 · mode hors ligne' : 'Web · Direction financière',
    allocations,
    tenders: [
      {
        id: `${index + 1}-t`,
        currency,
        receivedAmount: seed.amount,
        exchangeRate: currency === 'CDF' ? 2500 : 1,
        convertedAmount: baseAmount,
      },
    ],
    timeline: [
      ...(seed.status === 'cancelled'
        ? [
            {
              id: `${index + 1}-void`,
              title: 'Paiement annulé',
              detail: 'Doublon signalé et contrepassé par Sophie Kalonji',
              date: '6 juil. · 11:04',
              tone: 'danger' as const,
            },
          ]
        : []),
      {
        id: `${index + 1}-sync`,
        title:
          syncStatus === 'pending' ? 'Synchronisation en attente' : 'Synchronisation confirmée',
        detail:
          syncStatus === 'pending'
            ? 'Le paiement sera envoyé dès le retour de la connexion'
            : 'Écriture de caisse et allocations enregistrées',
        date: `${dates[index]} · ${time}`,
        tone: syncStatus === 'pending' ? 'warning' : 'success',
      },
      {
        id: `${index + 1}-create`,
        title: 'Paiement enregistré',
        detail: `Créé par ${index % 3 === 0 ? 'Jean Mukendi' : index % 3 === 1 ? 'Sophie Kalonji' : 'Patrick Ilunga'}`,
        date: `${dates[index]} · ${time}`,
        tone: 'info',
      },
    ],
    voidReason: seed.status === 'cancelled' ? 'Paiement enregistré en double' : undefined,
  }
})

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  validated: 'Validé',
  partial: 'Partiel',
  cancelled: 'Annulé',
  pending_sync: 'Hors ligne',
}

export const paymentMethodIcon: Record<PaymentMethod, string> = {
  'Espèces': 'ph--money',
  'Banque': 'ph--bank',
  'Mobile Money': 'ph--device-mobile',
}

export const formatPaymentAmount = (amount: number, currency: PaymentCurrency = 'USD') =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'CDF' ? 0 : 2,
  }).format(amount)
