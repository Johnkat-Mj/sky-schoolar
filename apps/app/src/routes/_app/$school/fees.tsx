import { createFileRoute } from '@tanstack/react-router'
import { FeesPage } from '~/pages/staff/finance/fees-page'

export const Route = createFileRoute('/_app/$school/fees')({ component: FeesPage })
