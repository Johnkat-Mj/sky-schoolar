import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_site/')({
  component: () => (
    <PagePlaceholder
      title='Accueil'
      description='Bienvenue sur Sky Scholar.'
    />
  ),
})
