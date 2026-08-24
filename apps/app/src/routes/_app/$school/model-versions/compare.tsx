import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/model-versions/compare')({
  component: () => (
    <PagePlaceholder
      dash
      title='Comparaison de versions'
      description='Mettez deux versions côte à côte.'
    />
  ),
})
