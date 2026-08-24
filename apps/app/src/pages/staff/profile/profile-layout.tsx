import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'

import { Avatar } from '@schoolar/ui/jk/avatar'
import { Button } from '@schoolar/ui/jk/button'

import { sessionKeys } from '~/entities/session/query-keys'
import { useI18n } from '~/i18n'
import { fetchMe, fetchSessionContext } from '~/shared/api/session'
import { useActiveSchool } from '~/shared/config/active-school'

const tabs = [
  { href: '/$school/profile', labelKey: 'profile.tab.info', icon: 'ph--user' },
  {
    href: '/$school/profile/security',
    labelKey: 'profile.tab.security',
    icon: 'ph--shield-check',
  },
  { href: '/$school/profile/sessions', labelKey: 'profile.tab.sessions', icon: 'ph--monitor' },
] as const

export function ProfileLayout() {
  const { t } = useI18n()
  const { schoolId, schoolSlug } = useActiveSchool()
  const pathname = useRouterState({ select: state => state.location.pathname })
  const userQuery = useQuery({
    queryKey: sessionKeys.me(),
    queryFn: fetchMe,
    staleTime: 30_000,
  })
  const contextQuery = useQuery({
    queryKey: sessionKeys.context(schoolId),
    queryFn: () => fetchSessionContext(schoolId),
    enabled: Boolean(schoolId),
    staleTime: 30_000,
  })
  const user = userQuery.data
  const context = contextQuery.data
  const accountDetails = [context?.membership.role?.name, context?.school?.name].filter(Boolean)

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="border-b border-border px-4 py-5 lg:px-6">
        <div className="flex items-center gap-4">
          {user?.avatarUrl ? (
            <Avatar
              src={user.avatarUrl}
              alt={t('profile.real.avatarAlt').replace('{name}', user.name)}
              size="xl"
            />
          ) : (
            <Avatar text={getInitials(user?.name)} size="xl" variant="soft" intent="primary" />
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-semibold text-fg-title">
              {user?.name ?? t('profile.real.loading')}
            </h1>
            <p className="truncate text-xs text-fg-muted">
              {accountDetails.length ? accountDetails.join(' · ') : (user?.email ?? '')}
            </p>
          </div>
          {userQuery.error ? (
            <Button
              variant="outline"
              intent="gray"
              size="sm"
              onPress={() => void userQuery.refetch()}
            >
              {t('profile.real.retry')}
            </Button>
          ) : null}
        </div>
      </div>

      <nav
        aria-label={t('profile.real.navigation')}
        className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border px-4 pt-2 lg:px-6"
      >
        {tabs.map(tab => {
          const active =
            tab.href === '/$school/profile'
              ? pathname === `/${schoolSlug}/profile`
              : pathname.startsWith(`/${schoolSlug}${tab.href.replace('/$school', '')}`)

          return (
            <Link
              key={tab.href}
              to={tab.href}
              params={{ school: schoolSlug }}
              data-state={active ? 'active' : 'inactive'}
              className="flex h-10 min-w-max items-center gap-2 border-b-2 border-transparent px-3 text-xs font-medium text-fg-muted hover:text-fg-title fx-active:border-primary fx-active:text-primary"
            >
              <span aria-hidden="true" className={`iconify ${tab.icon}`} />
              {t(tab.labelKey)}
            </Link>
          )
        })}
      </nav>

      <div className="min-h-0 flex-1 overflow-auto p-4 lg:p-6">
        <Outlet />
      </div>
    </section>
  )
}

function getInitials(name?: string) {
  if (!name) return '?'
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('')
}
