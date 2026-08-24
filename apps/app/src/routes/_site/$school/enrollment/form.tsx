import { createFileRoute } from '@tanstack/react-router'
import type { EnrollmentRequestType } from '~/entities/enrollment/types'
import { PublicEnrollmentFormPage } from '~/pages/public/public-enrollment'

type Search = { type?: EnrollmentRequestType }

export const Route = createFileRoute('/_site/$school/enrollment/form')({
  validateSearch: (search: Record<string, unknown>): Search => ({
    type: ['new', 'reenrollment', 'special'].includes(String(search.type))
      ? (search.type as EnrollmentRequestType)
      : undefined,
  }),
  component: FormRoute,
})

function FormRoute() {
  const { school } = Route.useParams()
  const search = Route.useSearch()
  return <PublicEnrollmentFormPage schoolSlug={school} requestType={search.type} />
}
