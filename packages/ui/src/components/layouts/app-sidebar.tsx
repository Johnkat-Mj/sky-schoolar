'use client'

import { cx } from '@schoolar/ui/lib/utils'
import { Icon } from '@schoolar/ui/jk/icon'
import type { SidebarModule } from '../shell/sidebar-types'

interface AppSidebarProps {
  modules: SidebarModule[]
  activeModule: string
  currentPath?: string
  ariaLabel?: string
  renderLink?: (
    props: {
      'href': string
      'children': React.ReactNode
      'className': string
      'data-state'?: string
    },
    route: { id: string; href: string; activeIfInUrl?: boolean; activeExclude?: string[] },
  ) => React.ReactNode
}

function isActiveRoute(
  currentPath: string,
  route: { href: string; activeIfInUrl?: boolean; activeExclude?: string[] },
): boolean {
  const url = currentPath
  const isExcluded =
    route.activeExclude?.some(excludePath => {
      if (excludePath.endsWith('/*')) {
        const prefix = excludePath.slice(0, -2)
        return url.startsWith(prefix)
      }
      return url.includes(excludePath)
    }) ?? false

  const hrefClean = route.href.replace(/\/$/, '')
  const urlClean = url.replace(/\/$/, '')
  return (
    hrefClean === urlClean || (!!route.activeIfInUrl && url.includes(route.href) && !isExcluded)
  )
}

export function AppSidebar({
  modules,
  activeModule,
  currentPath = '/',
  ariaLabel = 'Navigation du module',
  renderLink,
}: AppSidebarProps) {
  const activeItems = modules.find(m => m.name === activeModule)

  return (
    <nav
      aria-label={ariaLabel}
      className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-2 font-normal [scrollbar-gutter:stable]"
    >
      {activeItems
        ? activeItems.routes.map((group, index) => {
            const isFirst = index === 0
            return (
              <div
                key={`group-${index}`}
                className={cx('min-w-0 max-w-full', {
                  'mt-8 border-t border-dashed border-sidebar-border pt-3': !isFirst,
                })}
              >
                {group.title ? (
                  <span className="mb-3 block max-w-full truncate text-xs uppercase text-fg-muted">
                    {group.title}
                  </span>
                ) : null}
                <ul className="flex min-w-0 max-w-full flex-col gap-1.5 text-sm text-fg-muted">
                  {group.routes.map(route => {
                    const isActive = isActiveRoute(currentPath, route)
                    const linkClass =
                      'relative flex h-9 w-full min-w-0 max-w-full items-center gap-x-3 rounded-ui px-2.5 py-1.5 ring ring-transparent before:invisible before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-r-ui before:bg-primary before:opacity-0 hover:bg-sidebar-accent md:px-3 fx-active:bg-sidebar-accent/10 fx-active:text-primary fx-active:ring-sidebar-ring fx-active:before:visible fx-active:before:opacity-100'

                    if (renderLink) {
                      return (
                        <li key={route.id} className="min-w-0 max-w-full">
                          {renderLink(
                            {
                              'href': route.href,
                              'data-state': isActive ? 'active' : 'inactive',
                              'className': linkClass,
                              'children': (
                                <>
                                  <Icon
                                    name={route.icon}
                                    className="in-fx-active:text-primary/80"
                                  />
                                  <span className="min-w-0 flex-1 truncate">{route.text}</span>
                                  {typeof route.count === 'number' ? (
                                    <span className="ml-auto max-w-16 shrink-0 truncate rounded-full bg-muted px-1.5 py-0.5 text-[11px] leading-none text-fg-muted in-fx-active:bg-primary/10 in-fx-active:text-primary">
                                      {route.count.toLocaleString('fr-FR')}
                                    </span>
                                  ) : null}
                                </>
                              ),
                            },
                            route,
                          )}
                        </li>
                      )
                    }
                    return (
                      <li key={route.id} className="min-w-0 max-w-full">
                        <a
                          href={route.href}
                          data-state={isActive ? 'active' : 'inactive'}
                          className={linkClass}
                        >
                          <Icon name={route.icon} className="in-fx-active:text-primary/80" />
                          <span className="min-w-0 flex-1 truncate">{route.text}</span>
                          {typeof route.count === 'number' ? (
                            <span className="ml-auto max-w-16 shrink-0 truncate rounded-full bg-muted px-1.5 py-0.5 text-[11px] leading-none text-fg-muted in-fx-active:bg-primary/10 in-fx-active:text-primary">
                              {route.count.toLocaleString('fr-FR')}
                            </span>
                          ) : null}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })
        : null}
    </nav>
  )
}
