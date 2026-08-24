import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/onboarding/')({
  component: () => (
    <PagePlaceholder
      dash
      title='Onboarding'
      description='Démarrage de la configuration de votre école.'
    />
  ),
})
