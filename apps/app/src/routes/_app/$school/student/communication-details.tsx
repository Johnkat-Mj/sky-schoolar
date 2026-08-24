import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/student/communication-details')({
  component: () => (
    <PagePlaceholder
      dash
      title='Détail communication'
      description="Détails d'une communication."
    />
  ),
})
