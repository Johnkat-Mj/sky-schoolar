import type { SchoolSummary } from '~/entities/school/types'

export type LoginDestination = { kind: 'onboarding' } | { kind: 'school'; slug: string }

export function resolveLoginDestination(
  schools: SchoolSummary[],
  defaultSchoolId: string | null,
): LoginDestination {
  if (schools.length === 0) return { kind: 'onboarding' }
  if (schools.length === 1) return { kind: 'school', slug: schools[0].slug }

  const defaultSchool = defaultSchoolId ? schools.find(s => s.id === defaultSchoolId) : undefined
  return { kind: 'school', slug: (defaultSchool ?? schools[0]).slug }
}
