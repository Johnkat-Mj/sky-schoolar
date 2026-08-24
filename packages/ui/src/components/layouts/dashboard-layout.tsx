import type { ReactNode } from 'react'

import { DashProvider } from '../shell/dash-provider'
import { DashSidebar } from './dash-sidebar'
import { DashHeader } from './dash-header'
import { DashMainWrapper } from './dash-main-wrapper'
import { MobileBottomNav } from './mobile-bottom-nav'
import type { SchoolSummary, SidebarModule, User } from '../shell/sidebar-types'
import type { CommandMenuItem, CommandMenuLabels } from '../molecules/app-command-menu'
import type { LanguageOption } from '../molecules/language-switcher'

export interface RouterLinkRenderer {
  (props: {
    'href': string
    'children': ReactNode
    'className': string
    'data-state'?: string
  }): ReactNode
}

interface DashboardLayoutProps {
  modules: SidebarModule[]
  activeModule: string
  currentPath: string
  user: User
  activeSchool: SchoolSummary
  schools?: SchoolSummary[]
  locale?: string
  languages?: LanguageOption[]
  sidebarLabels?: SidebarLabels
  academicYearName?: string
  detailPanel?: ReactNode
  commandItems?: CommandMenuItem[]
  commandLabels?: CommandMenuLabels
  renderLink?: RouterLinkRenderer
  onUserLogout?: () => void
  onNavigateProfile?: () => void
  onNavigateSecurity?: () => void
  onNavigateSettings?: () => void
  onSetTheme?: (theme: 'system' | 'dark' | 'light') => void
  onSchoolChange?: (schoolId: string) => void
  onLocaleChange?: (locale: string) => void
  onCommandSelect?: (item: CommandMenuItem) => void
  children: ReactNode
}

export interface SidebarLabels {
  closeNavigation: string
  closeMenu: string
  moduleFallback: string
  moduleNavigation: string
  modulePreviewLabel: (moduleName: string) => string
  mobileNavigation: string
  schoolYear: string
  currentSchoolYear: string
  settings: string
  avatarAlt: (userName: string) => string
}

export function DashboardLayout({
  modules,
  activeModule,
  currentPath,
  user,
  activeSchool,
  schools,
  locale,
  languages,
  sidebarLabels,
  academicYearName,
  detailPanel,
  commandItems,
  commandLabels,
  renderLink,
  onUserLogout,
  onNavigateProfile,
  onNavigateSecurity,
  onNavigateSettings,
  onSetTheme,
  onSchoolChange,
  onLocaleChange,
  onCommandSelect,
  children,
}: DashboardLayoutProps) {
  const activeModuleItem = modules.find(module => module.name === activeModule)
  const activeRoute = activeModuleItem?.routes
    .flatMap(group => group.routes)
    .find(route => {
      const url = currentPath.replace(/\/$/, '')
      const href = route.href.replace(/\/$/, '')
      return href === url || (route.activeIfInUrl && currentPath.startsWith(route.href))
    })
  const headerTitle = activeRoute?.text ?? activeModuleItem?.text
  const headerSubtitle =
    typeof activeRoute?.count === 'number'
      ? `${activeRoute.count.toLocaleString('fr-FR')} résultats`
      : undefined

  return (
    <DashProvider>
      <DashSidebar
        modules={modules}
        activeModule={activeModule}
        currentPath={currentPath}
        user={user}
        activeSchool={activeSchool}
        schools={schools}
        academicYearName={academicYearName}
        labels={sidebarLabels}
        onSchoolChange={onSchoolChange}
        onUserLogout={onUserLogout}
        onNavigateSettings={onNavigateSettings}
        onSetTheme={onSetTheme}
        renderLink={renderLink}
      />
      <DashMainWrapper>
        <DashHeader
          title={headerTitle}
          subtitle={headerSubtitle}
          activeSchool={activeSchool}
          schools={schools}
          user={user}
          locale={locale}
          languages={languages}
          commandItems={commandItems}
          commandLabels={commandLabels}
          onCommandSelect={onCommandSelect}
          onSchoolChange={onSchoolChange}
          onLocaleChange={onLocaleChange}
          onUserLogout={onUserLogout}
          onNavigateProfile={onNavigateProfile}
          onNavigateSecurity={onNavigateSecurity}
          onNavigateSettings={onNavigateSettings}
          onSetTheme={onSetTheme}
        />
        <div className="flex min-h-0 flex-1 overflow-hidden rounded-b-ui border-x border-b border-border-dash bg-background">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</div>
          {detailPanel}
        </div>
      </DashMainWrapper>
      <MobileBottomNav
        modules={modules}
        activeModule={activeModule}
        ariaLabel={sidebarLabels?.mobileNavigation}
        renderLink={renderLink}
      />
    </DashProvider>
  )
}
