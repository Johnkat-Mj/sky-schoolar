'use client'

import type { ReactNode } from 'react'

import { cx } from '@schoolar/ui/lib/utils'

import type { SidebarModule } from '../shell/sidebar-types'

interface MobileBottomNavProps {
  modules: SidebarModule[]
  activeModule: string
  ariaLabel?: string
  renderLink?: (props: {
    'href': string
    'children': ReactNode
    'className': string
    'data-state'?: string
  }) => ReactNode
}

export function MobileBottomNav({
  modules,
  activeModule,
  ariaLabel = 'Navigation principale mobile',
  renderLink,
}: MobileBottomNavProps) {
  const visibleModules = modules.filter(module => !module.hidden).slice(0, 5)

  return (
    <nav
      aria-label={ariaLabel}
      className="fixed inset-x-2 bottom-2 z-40 grid h-16 grid-cols-5 rounded-2xl border border-border bg-bg/95 px-1 shadow-lg backdrop-blur-md lg:hidden"
    >
      {visibleModules.map(module => {
        const isActive = module.name === activeModule
        const content = (
          <>
            <span aria-hidden="true" className={cx('iconify text-lg', module.icon)} />
            <span className="max-w-full truncate text-[10px] font-medium">{module.text}</span>
          </>
        )
        const className =
          'flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-fg-muted fx-active:bg-primary/10 fx-active:text-primary'

        return renderLink ? (
          <div key={module.id} className="contents">
            {renderLink({
              'href': module.mainRoute,
              'children': content,
              className,
              'data-state': isActive ? 'active' : 'inactive',
            })}
          </div>
        ) : (
          <a
            key={module.id}
            href={module.mainRoute}
            className={className}
            data-state={isActive ? 'active' : 'inactive'}
          >
            {content}
          </a>
        )
      })}
    </nav>
  )
}
