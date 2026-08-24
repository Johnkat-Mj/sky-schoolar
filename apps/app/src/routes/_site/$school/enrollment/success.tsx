import { createFileRoute } from '@tanstack/react-router'
import { PublicEnrollmentSuccess } from '~/pages/public/public-enrollment'

type Search = { ref?: string; type?: string }

export const Route = createFileRoute('/_site/$school/enrollment/success')({
  validateSearch: (search: Record<string, unknown>): Search => ({
    ref: typeof search.ref === 'string' ? search.ref : undefined,
    type: typeof search.type === 'string' ? search.type : undefined,
  }),
  component: SuccessRoute,
})

function SuccessRoute() {
  const { school } = Route.useParams()
  return <PublicEnrollmentSuccess schoolSlug={school} reference={Route.useSearch().ref} />
}
