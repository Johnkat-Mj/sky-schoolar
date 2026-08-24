import { createFileRoute } from '@tanstack/react-router'
import { OverduePage } from '~/pages/staff/finance/collections-page'

export const Route = createFileRoute('/_app/$school/overdue')({ component: OverduePage })
