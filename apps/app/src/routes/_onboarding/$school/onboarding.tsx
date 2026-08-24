import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_onboarding/$school/onboarding')({
  component: () => <Outlet />,
})
