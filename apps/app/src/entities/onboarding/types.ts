export type OnboardingStep =
  | 'school-profile'
  | 'branding'
  | 'school-year'
  | 'academic-structure'
  | 'operations'
  | 'team'
  | 'summary'

export interface OnboardingState {
  schoolId: string
  status: 'in_progress' | 'completed' | 'abandoned'
  currentStep: OnboardingStep
  completedSteps: OnboardingStep[]
  version: number
  requirements: Record<string, boolean>
  schoolProfile: {
    name: string
    slug: string
    legalName: string | null
    email: string | null
    phone: string | null
    address: string | null
    city: string | null
    province: string | null
    country: string
    timezone: string
    defaultLocale: 'fr' | 'en' | 'sw' | 'ln'
    baseCurrency: string
  }
  branding: {
    logoUrl: string | null
    paletteId: string | null
    primaryColor: string
    accentColor: string
    radius: 'none' | 'compact' | 'soft' | 'rounded'
  }
  schoolYear: { id: string; name: string; startDate: string; endDate: string } | null
  structure: { sections: number; levels: number; classes: number }
  operations: { receiptPrefix: string; acceptedMethods: Array<'cash' | 'bank' | 'mobile'> }
  roles: Array<{ id: string; name: string }>
  completedAt: string | null
}

export interface CreateSchoolInput {
  name: string
  slug: string
  legalName?: string | null
  city?: string | null
  country?: string
  baseCurrency?: string
  timezone?: string
  defaultLocale?: 'fr' | 'en' | 'sw' | 'ln'
}
