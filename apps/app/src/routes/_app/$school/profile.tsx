import { createFileRoute } from '@tanstack/react-router'

import { ProfileLayout } from '~/pages/staff/profile/profile-layout'

export const Route = createFileRoute('/_app/$school/profile')({ component: ProfileLayout })
