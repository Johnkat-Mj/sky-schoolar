import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/$school/settings/enrollment')({
  component: () => <Outlet />,
})
