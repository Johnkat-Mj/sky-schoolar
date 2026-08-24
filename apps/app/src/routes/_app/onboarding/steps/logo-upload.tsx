import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/onboarding/steps/logo-upload')({
  component: () => (
    <PagePlaceholder
      dash
      title='Étape : Logo'
      description="Téléversez le logo de l'école."
    />
  ),
})
