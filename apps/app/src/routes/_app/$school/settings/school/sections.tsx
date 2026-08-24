import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/$school/settings/school/sections')({
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/$school/academic/sections', params })
  },
})
