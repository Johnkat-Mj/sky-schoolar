import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/model-versions')({
  component: () => <Outlet />,
})
