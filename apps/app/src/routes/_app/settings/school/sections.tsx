import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/settings/school/sections')({
  beforeLoad: () => {
    throw redirect({ to: '/academic/sections' })
  },
})
