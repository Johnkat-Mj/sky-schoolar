import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/onboarding/steps/school-info')({
  component: () => (
    <PagePlaceholder
      dash
      title='Étape : Informations'
      description="Renseignez les informations de l'école."
    />
  ),
})
