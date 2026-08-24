import { createFileRoute } from '@tanstack/react-router'

import { PagePlaceholder } from '~/components/PagePlaceholder'

export const Route = createFileRoute('/_app/$school/courses/assignment-suggestions')({
  component: () => (
    <PagePlaceholder
      dash
      title="Suggestions d'affectation"
      description="Suggestions automatiques d'affectation."
    />
  ),
})
