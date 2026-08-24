'use client'

import type { Ref } from 'react'

import { Icon } from '@schoolar/ui/jk/icon'

import { ModuleItem } from '../atoms/module-item'
import type { SidebarModule } from '../shell/sidebar-types'
import type { SidebarLabels } from './dashboard-layout'

type RenderLink = (props: {
  'href': string
  'children': React.ReactNode
  'className': string
  'data-state'?: string
}) => React.ReactNode

interface DashModulesItemsProps {
  modules: SidebarModule[]
  activeModule: string
  renderLink?: RenderLink
  onPreviewIntent?: (module: SidebarModule, trigger: HTMLLIElement) => void
  onPreviewLeave?: () => void
  onModulePress?: () => void
}

export function DashModulesItems({
  modules,
  activeModule,
  renderLink,
  onPreviewIntent,
  onPreviewLeave,
  onModulePress,
}: DashModulesItemsProps) {
  return (
    <ul className="flex flex-col items-center space-y-1 text-fg-muted">
      {modules.map(module => {
        if (module.hidden) return null
        return (
          <ModuleItem
            key={`module-${module.id}`}
            text={module.text}
            icon={module.icon}
            href={module.mainRoute}
            isActive={module.name === activeModule}
            showTooltip={false}
            onMouseEnter={event => onPreviewIntent?.(module, event.currentTarget)}
            onMouseLeave={onPreviewLeave}
            onMouseDown={onModulePress}
            renderLink={renderLink}
          />
        )
      })}
    </ul>
  )
}

interface ModuleNavigationPreviewProps {
  module: SidebarModule
  renderLink?: RenderLink
  onNavigate?: () => void
  containerRef?: Ref<HTMLDivElement>
  labels?: Pick<SidebarLabels, 'moduleNavigation' | 'modulePreviewLabel'>
}

export function ModuleNavigationPreview({
  module,
  renderLink,
  onNavigate,
  containerRef,
  labels,
}: ModuleNavigationPreviewProps) {
  const moduleNavigation = labels?.moduleNavigation ?? 'Navigation du module'
  const modulePreviewLabel =
    labels?.modulePreviewLabel?.(module.text) ?? `Aperçu du module ${module.text}`

  return (
    <div ref={containerRef} className="absolute inset-y-2 left-16 z-30 hidden w-68 pl-2 lg:flex">
      <section
        aria-label={modulePreviewLabel}
        className="flex h-full w-64 min-h-0 flex-col overflow-hidden rounded-ui border border-border-dash bg-background"
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-ui bg-primary/10 text-primary">
            <Icon name={module.icon} />
          </span>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-fg-title">
              {module.text}
            </span>
            <span className="block text-[11px] text-fg-muted">{moduleNavigation}</span>
          </div>
        </div>

        <nav
          aria-label={`${moduleNavigation} ${module.text}`}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-gutter:stable]"
        >
          <div className="space-y-5">
            {module.routes.map((group, groupIndex) => (
              <div key={`${module.id}-preview-${groupIndex}`}>
                {group.title ? (
                  <span className="mb-2 block truncate px-2 text-[10px] font-medium uppercase tracking-wide text-fg-muted">
                    {group.title}
                  </span>
                ) : null}
                <ul className="space-y-1">
                  {group.routes.map(route => {
                    const linkClass =
                      'flex min-h-10 w-full min-w-0 items-center gap-3 rounded-ui px-2.5 py-2 text-sm text-fg transition-colors hover:bg-surface-background hover:text-primary'
                    const children = (
                      <>
                        <Icon name={route.icon} className="shrink-0 text-fg-muted" />
                        <span className="min-w-0 flex-1 truncate">{route.text}</span>
                        {typeof route.count === 'number' ? (
                          <span className="max-w-16 shrink-0 truncate rounded-full bg-muted px-1.5 py-0.5 text-[10px] leading-none text-fg-muted">
                            {route.count.toLocaleString('fr-FR')}
                          </span>
                        ) : (
                          <Icon name="ph--caret-right" className="shrink-0 text-fg-muted" />
                        )}
                      </>
                    )

                    return (
                      <li key={route.id} onClick={onNavigate}>
                        {renderLink ? (
                          renderLink({ href: route.href, className: linkClass, children })
                        ) : (
                          <a href={route.href} className={linkClass}>
                            {children}
                          </a>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      </section>
    </div>
  )
}
