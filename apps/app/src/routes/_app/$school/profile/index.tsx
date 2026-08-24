import { createFileRoute } from '@tanstack/react-router'

import { ProfileInfoPage } from '~/pages/staff/profile/profile-info-page'

export const Route = createFileRoute('/_app/$school/profile/')({ component: ProfileInfoPage })
