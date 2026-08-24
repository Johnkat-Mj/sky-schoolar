import { Link, Outlet, createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'

import { Button } from '@schoolar/ui/jk/button'

import { schoolKeys } from '~/entities/school/query-keys'
import { fetchSchools } from '~/shared/api/session'
import { ActiveSchoolProvider } from '~/shared/config/active-school'
import { useI18n } from '~/i18n'

export const Route = createFileRoute('/_onboarding/$school')({
  component: SchoolOnboardingLayout,
})

function SchoolOnboardingLayout() {
  const { school } = Route.useParams()
  const schoolsQuery = useQuery({
    queryKey: schoolKeys.all,
    queryFn: fetchSchools,
    staleTime: 60_000,
  })
  const schools = schoolsQuery.data ?? []
  const activeSchoolSummary = schools.find(item => item.slug === school)
  const schoolNotFound = !schoolsQuery.isPending && !activeSchoolSummary

  if (schoolNotFound) return <SchoolNotFound />
  if (!activeSchoolSummary) return null

  return (
    <ActiveSchoolProvider
      value={{
        schoolId: activeSchoolSummary.id,
        schoolSlug: school,
        roleKey: null,
        permissions: [],
      }}
    >
      <Outlet />
    </ActiveSchoolProvider>
  )
}

function SchoolNotFound() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span aria-hidden="true" className="iconify ph--warning-circle text-5xl text-destructive" />
      <p className="max-w-md text-sm text-fg-muted">{t('school.notFound')}</p>
      <Link to="/schools">
        <Button variant="outline" intent="gray">
          {t('school.notFound.action')}
        </Button>
      </Link>
    </div>
  )
}
