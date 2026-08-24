import { useEffect, useMemo } from 'react'
import { Link, Outlet, createFileRoute, useNavigate, useRouterState } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { SidebarModule } from '@schoolar/ui/shell/sidebar-types'
import { DashboardLayout, type RouterLinkRenderer } from '@schoolar/ui/layouts/dashboard-layout'
import { Button } from '@schoolar/ui/jk/button'

import { modules } from '~/data/modules'
import { isLocale, type TranslationKey } from '~/i18n/dictionaries'
import { useI18n } from '~/i18n'
import { getActiveModule } from '~/lib/active-module'
import { useTheme } from '~/lib/theme-context'
import { fetchSchools, fetchSessionContext, logout } from '~/shared/api/session'
import { schoolKeys } from '~/entities/school/query-keys'
import { sessionKeys } from '~/entities/session/query-keys'
import { ActiveSchoolProvider } from '~/shared/config/active-school'
import { applySchoolBranding } from '~/shared/config/apply-school-branding'
import { schoolSettingsKeys } from '~/entities/school-settings/query-keys'
import { fetchSchoolBranding } from '~/shared/api/settings'
import { onboardingKeys } from '~/entities/onboarding/query-keys'
import { fetchOnboarding } from '~/shared/api/onboarding'

export const Route = createFileRoute('/_app/$school')({
  component: SchoolLayoutComponent,
})

function SchoolLayoutComponent() {
  const pathname = useRouterState({ select: s => s.location.pathname })
  const currentPath = useRouterState({ select: s => s.location.href })
  // Derived from `pathname` rather than `Route.useParams()`: during a
  // navigation that only changes the leaf route under this same layout
  // (e.g. onboarding -> dashboard), the resolved match params can lag one
  // render behind `location.pathname`, which briefly re-keys every query
  // below to the school being left instead of the one being entered.
  const school = pathname.split('/')[1] ?? ''
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { setMode, setRadius } = useTheme()
  const { locale, locales, setLocale, t } = useI18n()
  const activeModule = getActiveModule(pathname)
  const translatedModules = useMemo(() => translateSidebarModules(modules, t), [t])

  const schoolsQuery = useQuery({
    queryKey: schoolKeys.all,
    queryFn: fetchSchools,
    staleTime: 60_000,
  })
  const schools = schoolsQuery.data ?? []
  const activeSchoolSummary = schools.find(item => item.slug === school)
  const schoolId = activeSchoolSummary?.id ?? null
  const schoolNotFound = !schoolsQuery.isPending && !activeSchoolSummary

  const sessionQuery = useQuery({
    queryKey: sessionKeys.context(schoolId),
    queryFn: () => fetchSessionContext(schoolId),
    enabled: schoolId !== null,
    staleTime: 30_000,
  })
  const session = sessionQuery.data
  const canReadSettings =
    session?.membership.role?.key === 'owner' || session?.permissions.includes('settings.read')
  const brandingQuery = useQuery({
    queryKey: schoolSettingsKeys.branding(schoolId ?? 'none'),
    queryFn: () => fetchSchoolBranding(schoolId!),
    enabled: Boolean(schoolId && canReadSettings),
    staleTime: 60_000,
  })
  const canManageOnboarding =
    session?.membership.role?.key === 'owner' ||
    ['settings.update', 'academics.manage', 'users.manage'].every(permission =>
      session?.permissions.includes(permission),
    )
  const onboardingQuery = useQuery({
    queryKey: onboardingKeys.detail(schoolId ?? 'none'),
    queryFn: () => fetchOnboarding(schoolId!),
    enabled: Boolean(schoolId && canManageOnboarding),
    staleTime: 30_000,
  })
  useEffect(() => {
    if (
      onboardingQuery.data?.status !== 'in_progress' ||
      pathname.startsWith(`/${school}/onboarding`)
    )
      return
    void navigate({ to: '/$school/onboarding', params: { school } })
  }, [navigate, onboardingQuery.data?.status, pathname, school])
  useEffect(() => {
    if (!brandingQuery.data) return
    applySchoolBranding(brandingQuery.data)
    setRadius(brandingQuery.data.radius)
  }, [brandingQuery.data, setRadius])
  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: sessionKeys.all })
      await navigate({ to: '/login' })
    },
  })
  const sidebarLabels = useMemo(
    () => ({
      closeNavigation: t('sidebar.closeNavigation'),
      closeMenu: t('sidebar.closeMenu'),
      moduleFallback: t('sidebar.moduleFallback'),
      moduleNavigation: t('sidebar.moduleNavigation'),
      modulePreviewLabel: (moduleName: string) =>
        t('sidebar.modulePreview').replace('{module}', moduleName),
      mobileNavigation: t('sidebar.mobileNavigation'),
      schoolYear: t('sidebar.schoolYear'),
      currentSchoolYear: t('sidebar.currentSchoolYear'),
      settings: t('sidebar.module.settings'),
      avatarAlt: (userName: string) => t('sidebar.avatarAlt').replace('{user}', userName),
    }),
    [t],
  )
  const commandLabels = useMemo(
    () => ({
      triggerLabel: t('command.triggerLabel'),
      triggerPlaceholder: t('command.triggerPlaceholder'),
      title: t('command.title'),
      subtitle: t('command.subtitle'),
      searchPlaceholder: t('command.searchPlaceholder'),
      searchAriaLabel: t('command.searchAriaLabel'),
      closeShortcut: t('command.closeShortcut'),
      openHint: t('command.openHint'),
      noResultsTitle: t('command.noResultsTitle'),
      noResultsDescription: t('command.noResultsDescription'),
      resultsLabel: (count: number) =>
        t(count > 1 ? 'command.resultsPlural' : 'command.resultsSingular').replace(
          '{count}',
          String(count),
        ),
    }),
    [t],
  )
  const commandItems = useMemo(
    () => [
      {
        id: 'new-payment',
        label: t('command.item.newPayment.label'),
        description: t('command.item.newPayment.description'),
        icon: 'ph--receipt',
        group: t('command.group.quickActions'),
        keywords: [
          t('command.keyword.cashDesk'),
          t('command.keyword.receipt'),
          t('command.keyword.finance'),
        ],
      },
      {
        id: 'new-student',
        label: t('command.item.newStudent.label'),
        description: t('command.item.newStudent.description'),
        icon: 'ph--student',
        group: t('command.group.quickActions'),
        keywords: [t('command.keyword.schooling'), t('command.keyword.enrollment')],
      },
      {
        id: 'search-enrollment',
        label: t('command.item.searchEnrollment.label'),
        description: t('command.item.searchEnrollment.description'),
        icon: 'ph--files',
        group: t('command.group.navigation'),
        keywords: [t('command.keyword.file'), t('command.keyword.request')],
      },
      {
        id: 'sync',
        label: t('command.item.sync.label'),
        description: t('command.item.sync.description'),
        icon: 'ph--arrows-clockwise',
        group: t('command.group.navigation'),
        keywords: [t('command.keyword.offline'), t('command.keyword.network')],
      },
    ],
    [t],
  )
  const activeSchool = session?.school
    ? {
        id: session.school.id,
        name: session.school.name,
        code: session.school.code ?? session.school.slug.slice(0, 3).toUpperCase(),
        location:
          [session.school.city, session.school.province].filter(Boolean).join(', ') || undefined,
      }
    : (activeSchoolSummary ?? { id: 'unknown', name: 'École', code: 'ECO' })

  const changeLocale = (nextLocale: string) => {
    if (isLocale(nextLocale)) setLocale(nextLocale)
  }

  const changeSchool = (nextSchoolId: string) => {
    const target = schools.find(item => item.id === nextSchoolId)
    if (!target) return
    void navigate({ to: '/$school/dashboard', params: { school: target.slug } })
  }

  const renderLink: RouterLinkRenderer = ({ href, children, className, ...rest }) => (
    <Link to={`/${school}${href}` as any} className={className} {...rest}>
      {children}
    </Link>
  )

  if (schoolNotFound) return <SchoolNotFound />

  return (
    <DashboardLayout
      modules={translatedModules}
      activeModule={activeModule}
      currentPath={currentPath}
      user={{
        name: session?.user.name ?? 'Utilisateur',
        email: session?.user.email ?? '',
        avatar: session?.user.avatarUrl ?? undefined,
        role: session?.membership.role?.name ?? undefined,
      }}
      activeSchool={activeSchool}
      schools={schools}
      onSchoolChange={changeSchool}
      locale={locale}
      languages={locales}
      onLocaleChange={changeLocale}
      commandItems={commandItems}
      academicYearName="2025 — 2026"
      sidebarLabels={sidebarLabels}
      commandLabels={commandLabels}
      renderLink={renderLink}
      onNavigateProfile={() => navigate({ to: '/$school/profile', params: { school } })}
      onNavigateSecurity={() => navigate({ to: '/$school/profile/security', params: { school } })}
      onNavigateSettings={() => navigate({ to: '/$school/settings/branding', params: { school } })}
      onSetTheme={setMode}
      onUserLogout={() => logoutMutation.mutate()}
    >
      <ActiveSchoolProvider
        value={{
          schoolId,
          schoolSlug: school,
          roleKey: session?.membership.role?.key ?? null,
          permissions: session?.permissions ?? [],
        }}
      >
        <Outlet />
      </ActiveSchoolProvider>
    </DashboardLayout>
  )
}

function SchoolNotFound() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-background px-4 text-center">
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

function translateSidebarModules(
  items: SidebarModule[],
  t: (key: TranslationKey) => string,
): SidebarModule[] {
  return items.map(module => ({
    ...module,
    text: t(`sidebar.module.${module.id}` as TranslationKey),
    routes: module.routes.map((group, groupIndex) => ({
      ...group,
      title: group.title
        ? t(`sidebar.group.${module.id}.${groupIndex}` as TranslationKey)
        : undefined,
      routes: group.routes.map(route => ({
        ...route,
        text: t(`sidebar.route.${route.id}` as TranslationKey),
      })),
    })),
  }))
}
