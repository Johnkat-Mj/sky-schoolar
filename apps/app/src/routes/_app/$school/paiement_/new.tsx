import { createFileRoute } from '@tanstack/react-router'
import { NewPaymentPage } from '~/pages/staff/finance/new-payment-page'

export const Route = createFileRoute('/_app/$school/paiement_/new')({ component: NewPaymentPage })
