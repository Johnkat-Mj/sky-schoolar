import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/student/communication')({
  component: () => (
    <PagePlaceholder
      dash
      title='Communication élève'
      description="Communications avec l'élève."
    />
  ),
})
