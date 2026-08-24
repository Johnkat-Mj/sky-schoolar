import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/schools/')({
  component: () => (
    <PagePlaceholder
      dash
      title='Écoles'
      description='Liste des écoles.'
    />
  ),
})
