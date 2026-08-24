import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/teacher/dashboard')({
  component: () => (
    <PagePlaceholder
      dash
      title='Enseignants'
      description='Tableau de bord enseignants.'
    />
  ),
})
