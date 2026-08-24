import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/model-versions/history')({
  component: () => (
    <PagePlaceholder
      dash
      title='Historique'
      description='Historique des versions du modèle.'
    />
  ),
})
