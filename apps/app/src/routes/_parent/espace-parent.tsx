import { Link, Outlet, createFileRoute, useLocation } from '@tanstack/react-router'

import { Button } from '@schoolar/ui/jk/button'
import { StatusBadge } from '@schoolar/ui/molecules/status-badge'

import { parentProfile } from '~/data/parent-portal'

export const Route = createFileRoute('/_parent/espace-parent')({
  component: ParentPortalLayout,
})

interface ParentNavItem {
  href: string
  label: string
  icon: string
  count?: number
}

const parentNav: ParentNavItem[] = [
  { href: '/espace-parent/dashboard', label: 'Accueil', icon: 'ph--house' },
  { href: '/espace-parent/student/std-001', label: 'Mes enfants', icon: 'ph--student' },
  { href: '/espace-parent/schedules', label: 'Horaires', icon: 'ph--calendar-dots' },
  {
    href: '/espace-parent/communication',
    label: 'Messages',
    icon: 'ph--chat-circle-text',
    count: 1,
  },
]

function ParentPortalLayout() {
  const location = useLocation()
  return (
    <div className="min-h-screen bg-subtle-background text-fg">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 lg:px-6">
          <Link to="/espace-parent/dashboard" className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-xs font-bold text-white shadow-sm">
              CS
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="block truncate text-sm font-semibold text-fg-title">
                Complexe Scolaire La Lumière
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-wide text-fg-muted">
                Espace parent
              </span>
            </span>
          </Link>

          <nav className="mx-auto hidden items-center gap-1 md:flex" aria-label="Navigation parent">
            {parentNav.map(item => {
              const active = location.pathname.startsWith(
                item.href.split('/std-001')[0] ?? item.href,
              )
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${active ? 'bg-primary/10 text-primary' : 'text-fg-muted hover:bg-surface-background hover:text-fg-title'}`}
                >
                  <span aria-hidden="true" className={`iconify ${item.icon}`} />
                  {item.label}
                  {item.count ? (
                    <span className="flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] text-white">
                      {item.count}
                    </span>
                  ) : null}
                </a>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <StatusBadge tone="success" dot className="hidden sm:flex">
              Connecté
            </StatusBadge>
            <Button
              variant="ghost"
              intent="gray"
              size="sm"
              iconOnly
              aria-label="Notifications parent"
              className="relative"
            >
              <span aria-hidden="true" className="iconify ph--bell" />
              <span className="absolute right-1 top-1 size-2 rounded-full border-2 border-bg bg-destructive" />
            </Button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg p-1.5 text-left hover:bg-surface-background"
              aria-label={`Menu de ${parentProfile.name}`}
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {parentProfile.initials}
              </span>
              <span className="hidden lg:block">
                <span className="block text-xs font-semibold text-fg-title">
                  {parentProfile.name}
                </span>
                <span className="block text-[10px] text-fg-muted">Parent · 2 enfants</span>
              </span>
              <span
                aria-hidden="true"
                className="iconify ph--caret-down hidden text-fg-muted lg:block"
              />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-4 pb-24 pt-5 lg:px-6 lg:pb-8 lg:pt-7">
        <Outlet />
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-bg/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden"
        aria-label="Navigation parent mobile"
      >
        {parentNav.map(item => {
          const active = location.pathname.startsWith(item.href.split('/std-001')[0] ?? item.href)
          return (
            <a
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] font-medium ${active ? 'text-primary' : 'text-fg-muted'}`}
            >
              <span aria-hidden="true" className={`iconify ${item.icon} text-lg`} />
              {item.label}
              {item.count ? (
                <span className="absolute right-[22%] top-0 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] text-white">
                  {item.count}
                </span>
              ) : null}
            </a>
          )
        })}
      </nav>
    </div>
  )
}
