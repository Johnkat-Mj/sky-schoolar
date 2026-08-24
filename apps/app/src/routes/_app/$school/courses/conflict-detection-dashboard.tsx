import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/courses/conflict-detection-dashboard')({
  component: () => (
    <PagePlaceholder
      dash
      title='Détection de conflits'
      description="Tableau de bord des conflits d'horaire."
    />
  ),
})
