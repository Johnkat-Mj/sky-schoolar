import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/onboarding/steps/configuration')({
  component: () => (
    <PagePlaceholder
      dash
      title='Étape : Configuration'
      description='Configuration initiale.'
    />
  ),
})
