import { createFileRoute } from '@tanstack/react-router'
import { PublicEnrollmentLanding } from '~/pages/public/public-enrollment'

export const Route = createFileRoute('/_site/$school/inscription')({
  component: InscriptionRoute,
})

function InscriptionRoute() {
  const { school } = Route.useParams()
  return <PublicEnrollmentLanding schoolSlug={school} />
}
