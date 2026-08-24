import type { SchoolSummary } from './types'

type ApiMembership = {
  school: {
    id: string
    slug: string
    name: string
    code: string | null
    city: string | null
    province: string | null
  }
}

export function mapSchoolSummary(item: ApiMembership): SchoolSummary {
  return {
    id: item.school.id,
    slug: item.school.slug,
    name: item.school.name,
    code: item.school.code ?? item.school.id.slice(0, 3).toUpperCase(),
    location: [item.school.city, item.school.province].filter(Boolean).join(', ') || undefined,
  }
}
