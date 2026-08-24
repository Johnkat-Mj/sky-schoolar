import { createFileRoute } from '@tanstack/react-router'
import { DerogationsPage } from '~/pages/staff/finance/collections-page'

export const Route = createFileRoute('/_app/$school/derogations')({ component: DerogationsPage })
