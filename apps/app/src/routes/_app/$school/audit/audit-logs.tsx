import { createFileRoute } from '@tanstack/react-router'

import { AuditLogsPage } from '~/pages/staff/audit'

export const Route = createFileRoute('/_app/$school/audit/audit-logs')({
  component: AuditLogsPage,
})
