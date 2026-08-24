import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/model-versions/')({
  component: () => (
    <PagePlaceholder
      dash
      title='Versions de modèle'
      description='Historique des versions.'
    />
  ),
})
