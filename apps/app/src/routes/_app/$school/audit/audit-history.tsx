import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/audit/audit-history')({
  component: () => (
    <PagePlaceholder
      dash
      title="Historique d'audit"
      description='Historique des actions.'
    />
  ),
})
