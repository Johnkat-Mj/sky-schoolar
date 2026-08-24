import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/onboarding/steps/summary')({
  component: () => (
    <PagePlaceholder
      dash
      title='Étape : Récapitulatif'
      description='Validation de la configuration.'
    />
  ),
})
