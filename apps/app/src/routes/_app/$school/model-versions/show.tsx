import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/model-versions/show')({
  component: () => (
    <PagePlaceholder
      dash
      title='Détail de version'
      description="Détails d'une version."
    />
  ),
})
