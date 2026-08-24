'use client'

import {
  Menu,
  MenuContent,
  MenuHeader,
  MenuIcon,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSection,
  MenuTrigger,
  MenuSubMenu,
} from '@schoolar/ui/jk/menu'
import { buttonStyles } from '@schoolar/ui/jk/button'
import type { User } from '../shell/sidebar-types'

export interface CurrentUser extends User {}

interface UserDropdownAppProps {
  user: CurrentUser
  onLogout?: () => void
  onNavigateSettings?: () => void
  onSetTheme?: (theme: 'system' | 'dark' | 'light') => void
}

export function UserDropdownApp({ user, onLogout, onNavigateSettings, onSetTheme }: UserDropdownAppProps) {
  return (
    <Menu>
      <MenuTrigger
        aria-label="Open user menu"
        className={buttonStyles({
          variant: 'ghost',
          size: 'none',
          className: 'flex gap-3 w-full p-1 rounded-ui border border-border-strong/40',
        })}
      >
        <div className="size-9 rounded-md overflow-hidden bg-primary/10 flex items-center justify-center">
          {user.avatar ? (
            <img
              className="size-full rounded-md object-cover"
              src={user.avatar}
              width={200}
              height={200}
              alt={`Avatar ${user.name}`}
            />
          ) : (
            <span className="text-primary font-medium text-sm">
              {user.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
            </span>
          )}
        </div>
        <div className="flex flex-1 justify-between items-center overflow-hidden">
          <div className="flex flex-1 flex-col -space-y-0.5 text-left">
            <span className="font-medium text-sm text-fg-title line-clamp-1">{user.name}</span>
            <span className="text-xs text-fg-muted line-clamp-1">{user.email}</span>
          </div>
          <span aria-hidden="true" className="flex w-max px-0.5 py-1 text-sm">
            <span className="iconify ph--caret-down" />
          </span>
        </div>
      </MenuTrigger>

      <MenuContent popover={{ placement: 'bottom' }} className="min-w-50">
        <MenuHeader separator>
          <span className="block">{user.name}</span>
          <span className="font-normal text-fg-muted">{user.email}</span>
        </MenuHeader>

        <MenuSection>
          <MenuItem onAction={onNavigateSettings}>
            <MenuIcon aria-hidden="true">
              <span className="iconify ph--gear" />
            </MenuIcon>
            <MenuLabel>Reglages</MenuLabel>
          </MenuItem>
        </MenuSection>

        <MenuSeparator />

        <MenuSubMenu>
          <MenuItem isDisabled>
            <MenuIcon aria-hidden="true">
              <span className="iconify ph--palette" />
            </MenuIcon>
            <MenuLabel>Thèmes</MenuLabel>
          </MenuItem>
          <MenuContent>
            <MenuItem onAction={() => onSetTheme?.('system')}>
              <MenuIcon aria-hidden="true">
                <span className="iconify ph--monitor" />
              </MenuIcon>
              <MenuLabel>Système</MenuLabel>
            </MenuItem>
            <MenuItem onAction={() => onSetTheme?.('dark')}>
              <MenuIcon aria-hidden="true">
                <span className="iconify ph--moon" />
              </MenuIcon>
              <MenuLabel>Mode sombre</MenuLabel>
            </MenuItem>
            <MenuItem onAction={() => onSetTheme?.('light')}>
              <MenuIcon aria-hidden="true">
                <span className="iconify ph--sun" />
              </MenuIcon>
              <MenuLabel>Mode clair</MenuLabel>
            </MenuItem>
          </MenuContent>
        </MenuSubMenu>

        <MenuSeparator />

        <MenuItem>
          <MenuLabel>Contact Support</MenuLabel>
        </MenuItem>

        <MenuSeparator />

        <MenuItem onAction={onLogout}>
          <MenuIcon aria-hidden="true">
            <span className="iconify ph--sign-out" />
          </MenuIcon>
          <MenuLabel>Se déconnecter</MenuLabel>
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}