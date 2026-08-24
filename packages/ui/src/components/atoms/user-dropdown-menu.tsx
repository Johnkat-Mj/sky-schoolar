'use client'

import { useCallback, useRef } from 'react'
import { Button } from '../jk/button'
import { Popover, PopoverContent } from '../jk/popover'
import { Avatar } from '../jk/avatar'
import type { User } from '../shell/sidebar-types'

interface UserDropdownMenuProps {
  user: User
  onLogout?: () => void
  onNavigateProfile?: () => void
  onNavigateSecurity?: () => void
  onNavigateSettings?: () => void
  onSetTheme?: (theme: 'system' | 'dark' | 'light') => void
}

export function UserDropdownMenu({
  user,
  onLogout,
  onNavigateProfile,
  onNavigateSecurity,
  onNavigateSettings,
  onSetTheme,
}: UserDropdownMenuProps) {
  const menuItemsRef = useRef<(HTMLButtonElement | null)[]>([])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const items = menuItemsRef.current.filter(Boolean) as HTMLButtonElement[]
    const focused = document.activeElement as HTMLElement | null
    const idx = items.indexOf(focused as HTMLButtonElement)

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = idx < items.length - 1 ? idx + 1 : 0
      items[next]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = idx > 0 ? idx - 1 : items.length - 1
      items[prev]?.focus()
    }
  }, [])

  const initials = user.name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <Popover>
      <Button variant="ghost" intent="gray" size="sm" iconOnly aria-label={`Menu de ${user.name}`}>
        {user.avatar ? (
          <Avatar src={user.avatar} alt="" size="sm" />
        ) : (
          <Avatar text={initials} size="sm" variant="soft" intent="primary" />
        )}
      </Button>
      <PopoverContent placement="bottom end" className="w-64 p-0">
        <div role="menu" aria-label={`Menu de ${user.name}`} onKeyDown={handleKeyDown}>
          <div className="flex items-center gap-x-3 border-b border-border px-3 py-3">
            <div className="size-10 rounded-ui bg-primary/10 flex items-center justify-center">
              {user.avatar ? (
                <img
                  className="size-full rounded-ui object-cover"
                  src={user.avatar}
                  alt=""
                  width={200}
                  height={200}
                />
              ) : (
                <span className="iconify ph--user text-lg text-primary" />
              )}
            </div>
            <div className="flex flex-col">
              <h4 className="font-semibold text-title-foreground text-sm">{user.name}</h4>
              <span className="text-xs text-muted-foreground">
                {user.role ?? 'Administration'} · {user.email}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-b border-border px-3 py-2">
            <Button
              size="sm"
              variant="none"
              className="hover:bg-surface-background bg-surface-background dark:bg-background justify-center border border-border dark:border-transparent text-title-foreground dark:text-muted-foreground"
              onPress={() => onSetTheme?.('light')}
            >
              <span className="iconify ph--sun flex" />
              <span className="ml-1.5">Light</span>
            </Button>
            <Button
              size="sm"
              variant="none"
              className="hover:bg-surface-background bg-backgrounddark:bg-surface-background justify-center border border-transparent dark:border-border-input text-muted-foreground dark:text-title-foreground"
              onPress={() => onSetTheme?.('dark')}
            >
              <span className="iconify ph--moon flex" />
              <span className="ml-1.5">Dark</span>
            </Button>
          </div>

          <div className="p-1.5">
            <button
              ref={el => {
                menuItemsRef.current[0] = el
              }}
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-surface-background outline-none focus-visible:ring-1 focus-visible:ring-primary"
              onClick={onNavigateProfile}
            >
              <span className="iconify ph--pen text-sm" />
              Profil
            </button>
            <button
              ref={el => {
                menuItemsRef.current[1] = el
              }}
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-surface-background outline-none focus-visible:ring-1 focus-visible:ring-primary"
              onClick={() => onNavigateSettings?.()}
            >
              <span className="iconify ph--paint-brush text-sm" />
              Apparence
            </button>
            <button
              ref={el => {
                menuItemsRef.current[2] = el
              }}
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-surface-background outline-none focus-visible:ring-1 focus-visible:ring-primary"
              onClick={onNavigateSecurity}
            >
              <span className="iconify ph--lock-key text-sm" />
              Sécurité
            </button>
            <button
              ref={el => {
                menuItemsRef.current[3] = el
              }}
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-surface-background outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              <span className="iconify ph--wallet text-sm" />
              Billing
            </button>
          </div>

          <div className="border-t border-border p-1.5">
            <button
              ref={el => {
                menuItemsRef.current[4] = el
              }}
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-surface-background outline-none focus-visible:ring-1 focus-visible:ring-primary"
              onClick={onLogout}
            >
              <span className="iconify ph--sign-out text-sm" />
              Se déconnecter
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
