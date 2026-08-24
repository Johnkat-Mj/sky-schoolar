import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/audit/audit-statistics')({
  component: () => (
    <PagePlaceholder
      dash
      title="Statistiques d'audit"
      description="Indicateurs d'activité."
    />
  ),
})
