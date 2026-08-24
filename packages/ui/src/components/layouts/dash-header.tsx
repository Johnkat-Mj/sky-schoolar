'use client'

import { Button } from '@schoolar/ui/jk/button'
import {
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
} from '@schoolar/ui/jk/popover'
import { ToggleSidebar } from '../atoms/toggle-sidebar'
import { ToggleSidebarSize } from '../atoms/toggle-sidebar-size'
import { UserDropdownMenu } from '../atoms/user-dropdown-menu'
import {
  AppCommandMenu,
  type CommandMenuItem,
  type CommandMenuLabels,
} from '../molecules/app-command-menu'
import { LanguageSwitcher, type LanguageOption } from '../molecules/language-switcher'
import { SchoolSwitcher } from '../molecules/school-switcher'
import type { SchoolSummary, User } from '../shell/sidebar-types'

interface DashHeaderProps {
  title?: string
  subtitle?: string
  activeSchool: SchoolSummary
  schools?: SchoolSummary[]
  user: User
  locale?: string
  languages?: LanguageOption[]
  commandItems?: CommandMenuItem[]
  commandLabels?: CommandMenuLabels
  onCommandSelect?: (item: CommandMenuItem) => void
  onSchoolChange?: (schoolId: string) => void
  onLocaleChange?: (locale: string) => void
  onUserLogout?: () => void
  onNavigateProfile?: () => void
  onNavigateSecurity?: () => void
  onNavigateSettings?: () => void
  onSetTheme?: (theme: 'system' | 'dark' | 'light') => void
}

export function DashHeader({
  title = 'Tableau de bord',
  subtitle,
  activeSchool,
  schools,
  user,
  locale,
  languages,
  commandItems,
  commandLabels,
  onCommandSelect,
  onSchoolChange,
  onLocaleChange,
  onUserLogout,
  onNavigateProfile,
  onNavigateSecurity,
  onNavigateSettings,
  onSetTheme,
}: DashHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center pt-1 lg:pt-2">
      <div className="flex h-full w-full items-center justify-between gap-2 rounded-t-ui border border-border-dash bg-background px-2 lg:px-3">
        <div className="flex min-w-0 items-center gap-3">
          <ToggleSidebar />
          <ToggleSidebarSize />
          <div className="hidden sm:block xl:hidden">
            <SchoolSwitcher
              activeSchool={activeSchool}
              schools={schools}
              compact
              onSchoolChange={onSchoolChange}
            />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-fg-title md:text-base">{title}</h1>
            {subtitle ? <p className="truncate text-xs text-fg-muted">{subtitle}</p> : null}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 justify-end px-1 md:justify-center md:px-4">
          <AppCommandMenu items={commandItems} labels={commandLabels} onSelect={onCommandSelect} />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1.5">
          {locale && languages?.length ? (
            <LanguageSwitcher
              locale={locale}
              languages={languages}
              onLocaleChange={onLocaleChange}
            />
          ) : null}

          <Popover>
            <Button
              variant="ghost"
              intent="gray"
              size="sm"
              iconOnly
              aria-label="Notifications"
              className="relative"
            >
              <span aria-hidden="true" className="iconify ph--bell" />
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-destructive ring-2 ring-bg" />
            </Button>
            <PopoverContent placement="bottom end" className="w-80 p-1">
              <PopoverHeader className="border-b border-border px-3 py-3">
                <PopoverTitle>Notifications</PopoverTitle>
              </PopoverHeader>
              <PopoverBody className="space-y-1 p-1.5">
                <div className="rounded-ui bg-warning/8 px-3 py-2.5">
                  <p className="text-sm font-medium text-fg-title">7 demandes à traiter</p>
                  <p className="mt-0.5 text-xs text-fg-muted">
                    Inscriptions en attente depuis plus de 48 heures.
                  </p>
                </div>
                <div className="rounded-ui px-3 py-2.5 hover:bg-surface-background">
                  <p className="text-sm font-medium text-fg-title">Rapport de caisse disponible</p>
                  <p className="mt-0.5 text-xs text-fg-muted">
                    La clôture du 12 juillet est prête.
                  </p>
                </div>
              </PopoverBody>
            </PopoverContent>
          </Popover>

          <UserDropdownMenu
            user={user}
            onLogout={onUserLogout}
            onNavigateProfile={onNavigateProfile}
            onNavigateSecurity={onNavigateSecurity}
            onNavigateSettings={onNavigateSettings}
            onSetTheme={onSetTheme}
          />
        </div>
      </div>
    </header>
  )
}
