'use client'

import { useEffect, useRef, useState } from 'react'

import { cx } from '@schoolar/ui/lib/utils'
import { Button } from '@schoolar/ui/jk/button'
import { useDashContext } from '../shell/dash-provider'
import { ModuleItem } from '../atoms/module-item'
import { SchoolSwitcher } from '../molecules/school-switcher'

import { DashModulesItems, ModuleNavigationPreview } from './modules-items'
import { AppSidebar } from './app-sidebar'
import type { SidebarLabels } from './dashboard-layout'
import type { SchoolSummary, SidebarModule, User } from '../shell/sidebar-types'

interface DashSidebarProps {
  modules: SidebarModule[]
  activeModule: string
  currentPath?: string
  user: User
  activeSchool: SchoolSummary
  schools?: SchoolSummary[]
  academicYearName?: string
  labels?: SidebarLabels
  onSchoolChange?: (schoolId: string) => void
  onUserLogout?: () => void
  onNavigateSettings?: () => void
  onSetTheme?: (theme: 'system' | 'dark' | 'light') => void
  /** Render-prop used to wrap links with the host router. */
  renderLink?: (props: {
    'href': string
    'children': React.ReactNode
    'className': string
    'data-state'?: string
  }) => React.ReactNode
}

export function DashSidebar({
  modules,
  activeModule,
  currentPath = '/',
  user,
  activeSchool,
  schools,
  academicYearName,
  labels,
  onSchoolChange,
  renderLink,
}: DashSidebarProps) {
  const { isOpenSidebar, isResizedSidebar, closeSidebar } = useDashContext()
  const [previewModule, setPreviewModule] = useState<SidebarModule | null>(null)
  const previewOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const previewCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const previewTriggerRef = useRef<HTMLLIElement | null>(null)
  const previewPanelRef = useRef<HTMLDivElement | null>(null)
  const activeModuleItem = modules.find(module => module.name === activeModule)
  const sidebarLabels: SidebarLabels = {
    closeNavigation: 'Fermer la navigation',
    closeMenu: 'Fermer le menu',
    moduleFallback: 'Module',
    moduleNavigation: 'Navigation du module',
    modulePreviewLabel: moduleName => `Aperçu du module ${moduleName}`,
    mobileNavigation: 'Navigation principale mobile',
    schoolYear: 'Année scolaire',
    currentSchoolYear: 'Année en cours',
    settings: 'Paramètres',
    avatarAlt: userName => `Avatar ${userName}`,
    ...labels,
  }
  const userInitials = user.name
    ?.split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const clearOpenTimer = () => {
    if (!previewOpenTimerRef.current) return
    clearTimeout(previewOpenTimerRef.current)
    previewOpenTimerRef.current = null
  }

  const clearCloseTimer = () => {
    if (!previewCloseTimerRef.current) return
    clearTimeout(previewCloseTimerRef.current)
    previewCloseTimerRef.current = null
  }

  const closeModulePreview = () => {
    clearOpenTimer()
    clearCloseTimer()
    setPreviewModule(null)
  }

  const schedulePreviewOpen = (module: SidebarModule, trigger: HTMLLIElement) => {
    if (typeof window === 'undefined' || !window.matchMedia('(min-width: 1024px)').matches) {
      return
    }

    previewTriggerRef.current = trigger
    clearOpenTimer()
    clearCloseTimer()
    previewOpenTimerRef.current = setTimeout(() => {
      setPreviewModule(module)
      previewOpenTimerRef.current = null
    }, 280)
  }

  const schedulePreviewClose = () => {
    clearOpenTimer()
    if (previewCloseTimerRef.current) return

    previewCloseTimerRef.current = setTimeout(() => {
      setPreviewModule(null)
      previewCloseTimerRef.current = null
    }, 320)
  }

  useEffect(() => {
    if (!previewModule) return

    const containsPoint = (rect: DOMRect, x: number, y: number) =>
      x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom

    const handlePointerMove = (event: PointerEvent) => {
      const trigger = previewTriggerRef.current
      const panel = previewPanelRef.current
      if (!trigger || !panel) return

      const triggerRect = trigger.getBoundingClientRect()
      const panelRect = panel.getBoundingClientRect()
      const isOnTrigger = containsPoint(triggerRect, event.clientX, event.clientY)
      const isOnPanel = containsPoint(panelRect, event.clientX, event.clientY)
      const isInCorridor =
        event.clientX >= triggerRect.right &&
        event.clientX <= panelRect.left &&
        event.clientY >= triggerRect.top - 8 &&
        event.clientY <= triggerRect.bottom + 8

      if (isOnTrigger || isOnPanel || isInCorridor) {
        clearCloseTimer()
        return
      }

      schedulePreviewClose()
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => document.removeEventListener('pointermove', handlePointerMove)
  }, [previewModule])

  useEffect(() => {
    return () => {
      if (previewOpenTimerRef.current) clearTimeout(previewOpenTimerRef.current)
      if (previewCloseTimerRef.current) clearTimeout(previewCloseTimerRef.current)
    }
  }, [])

  return (
    <>
      <Button
        variant="none"
        size="none"
        aria-label={sidebarLabels.closeNavigation}
        onPress={closeSidebar}
        data-state={isOpenSidebar ? 'open' : 'close'}
        className="invisible fixed inset-0 z-40 bg-dark/30 opacity-0 backdrop-blur-[1px] fx-open:visible fx-open:opacity-100 lg:hidden"
      />
      <aside
        data-state={isOpenSidebar ? 'open' : 'close'}
        data-resized={isResizedSidebar ? 'true' : 'false'}
        className={cx(
          'fixed inset-y-0 left-0 z-50 w-5/6 max-w-84 sm:w-84 sm:max-w-none lg:translate-x-0',
          'bg-dash-background lg:bg-transparent',
          'invisible origin-left -translate-x-full scale-[.96] opacity-0',
          'lg:visible lg:translate-x-0 lg:scale-100 lg:opacity-100',
          'fx-open:visible fx-open:translate-x-0 fx-open:scale-100 fx-open:opacity-100',
          'flex gap-2 p-2',
          'lg:fx-resized:w-16',
        )}
      >
        <div className="relative z-40 flex h-full w-14 flex-col rounded-ui">
          <div className="flex h-14 items-center justify-center border-b border-border px-2 py-2">
            {renderLink ? (
              renderLink({
                href: '/dashboard',
                className:
                  'flex size-10 items-center justify-center rounded-ui bg-fg-title text-background',
                children: (
                  <span className="text-xs font-bold">
                    {activeSchool.code.slice(0, 2).toUpperCase()}
                  </span>
                ),
              })
            ) : (
              <a
                href="/dashboard"
                className="flex size-10 items-center justify-center rounded-ui bg-fg-title text-background"
              >
                <span className="text-xs font-bold">
                  {activeSchool.code.slice(0, 2).toUpperCase()}
                </span>
              </a>
            )}
          </div>
          <div className="flex flex-1 flex-col items-center overflow-hidden overflow-y-auto py-6">
            <DashModulesItems
              modules={modules}
              activeModule={activeModule}
              renderLink={renderLink}
              onPreviewIntent={schedulePreviewOpen}
              onPreviewLeave={clearOpenTimer}
              onModulePress={closeModulePreview}
            />
          </div>
          <div className="flex min-h-14 items-center justify-center">
            <ul className="flex flex-col items-center gap-1">
              <ModuleItem
                href="/settings"
                text={sidebarLabels.settings}
                icon="ph--gear"
                isActive={activeModule === 'settings'}
                renderLink={renderLink}
              />
              <ModuleItem
                href="/profile"
                text={user.name}
                icon=""
                isActive={currentPath.startsWith('/profile')}
                renderLink={props => {
                  const avatar = (
                    <span className="flex size-10 items-center justify-center rounded-ui border border-border bg-foreground text-xs font-semibold text-background">
                      {user.avatar ? (
                        <img
                          className="size-full rounded-ui object-cover"
                          src={user.avatar}
                          alt={sidebarLabels.avatarAlt(user.name)}
                        />
                      ) : (
                        userInitials
                      )}
                    </span>
                  )

                  return renderLink ? (
                    renderLink({ ...props, children: avatar })
                  ) : (
                    <a
                      href={props.href}
                      className={props.className}
                      data-state={props['data-state']}
                    >
                      {avatar}
                    </a>
                  )
                }}
              />
            </ul>
          </div>
        </div>
        <div
          data-resized={isResizedSidebar ? 'true' : 'false'}
          className={cx(
            'origin-left lg:fx-resized:invisible lg:fx-resized:-translate-x-1 lg:fx-resized:scale-[.96] lg:fx-resized:opacity-0',
            'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
            'rounded-ui border border-sidebar-border bg-sidebar',
            'transform duration-300 ease-linear',
          )}
        >
          <div className="flex shrink-0 p-3">
            <div className="min-w-0 flex-1 border-b border-sidebar-ring pb-3">
              <div className="flex items-center gap-2">
                <SchoolSwitcher
                  activeSchool={activeSchool}
                  schools={schools}
                  className="min-w-0 flex-1"
                  onSchoolChange={onSchoolChange}
                />
                <Button
                  variant="ghost"
                  intent="gray"
                  size="sm"
                  iconOnly
                  className="shrink-0 lg:hidden"
                  aria-label={sidebarLabels.closeMenu}
                  onPress={closeSidebar}
                >
                  <span aria-hidden="true" className="iconify ph--x" />
                </Button>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cx(
                    'iconify shrink-0 text-sm text-primary',
                    activeModuleItem?.icon ?? 'ph--squares-four',
                  )}
                />
                <span className="block truncate text-xs font-semibold text-fg-title">
                  {activeModuleItem?.text ?? sidebarLabels.moduleFallback}
                </span>
              </div>
            </div>
          </div>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <AppSidebar
              modules={modules}
              activeModule={activeModule}
              currentPath={currentPath}
              ariaLabel={sidebarLabels.moduleNavigation}
              renderLink={renderLink}
            />
          </div>
          <div className="flex shrink-0 p-4">
            <div className="flex w-full items-center gap-3 border-t border-border-input pt-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-ui bg-background text-primary ring-1 ring-border">
                <span aria-hidden="true" className="iconify ph--calendar-dots" />
              </span>
              <div className="flex flex-1 flex-col">
                <span className="text-[10px] font-medium uppercase tracking-wide text-fg-muted">
                  {sidebarLabels.schoolYear}
                </span>
                <span className="truncate text-sm font-semibold text-fg-title">
                  {academicYearName ?? sidebarLabels.currentSchoolYear}
                </span>
              </div>
            </div>
          </div>
        </div>
        {previewModule ? (
          <ModuleNavigationPreview
            module={previewModule}
            renderLink={renderLink}
            onNavigate={closeModulePreview}
            containerRef={previewPanelRef}
            labels={sidebarLabels}
          />
        ) : null}
      </aside>
    </>
  )
}
