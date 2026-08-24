import { createFileRoute } from '@tanstack/react-router'
import { SchoolYearsPage } from '~/pages/staff/school-years'
export const Route = createFileRoute('/_app/$school/school-years')({ component: SchoolYearsPage })
