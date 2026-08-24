import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_onboarding/onboarding')({
  component: () => <Outlet />,
})
