import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/audit/')({
  component: () => (
    <PagePlaceholder
      dash
      title='Audit'
      description="Centre d'audit."
    />
  ),
})
