import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/audit/audit-logs')({
  component: () => (
    <PagePlaceholder
      dash
      title="Logs d'audit"
      description='Journaux détaillés.'
    />
  ),
})
