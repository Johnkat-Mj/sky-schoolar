'use client'

import type { ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import { Input, InputGroup } from '@schoolar/ui/jk/input'
import { cx } from '@schoolar/ui/lib/utils'

export type DataViewMode = 'table' | 'list' | 'card'

type DataViewShellProps = {
  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  children: ReactNode
  actions?: ReactNode
  filters?: ReactNode
  showUtilityActions?: boolean
  className?: string
  contentClassName?: string
} & (
  | {
      showViewModes?: true
      mode: DataViewMode
      onModeChange: (mode: DataViewMode) => void
    }
  | {
      showViewModes: false
      mode?: never
      onModeChange?: never
    }
)

const viewModes: Array<{ mode: DataViewMode; label: string; icon: string }> = [
  { mode: 'table', label: 'Tableau', icon: 'ph--table' },
  { mode: 'list', label: 'Liste', icon: 'ph--list-bullets' },
  { mode: 'card', label: 'Cartes', icon: 'ph--cards' },
]

export function DataViewShell({
  searchPlaceholder = 'Rechercher',
  searchValue,
  onSearchChange,
  mode,
  onModeChange,
  children,
  actions,
  filters,
  showUtilityActions = true,
  showViewModes = true,
  className,
  contentClassName,
}: DataViewShellProps) {
  return (
    <section className={cx('flex min-h-0 flex-1 flex-col overflow-hidden bg-background', className)}>
      <div className="border-b border-border bg-background">
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 lg:px-6">
          <InputGroup className="min-w-56 flex-1 sm:max-w-xl">
            <Input
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={event => onSearchChange?.(event.currentTarget.value)}
              className="ps-8 text-sm text-fg placeholder:text-muted-foreground"
              size="none"
              variant="unstyled"
            />
            <InputGroup.Leading absolute>
              <span
                aria-hidden="true"
                className="iconify text-xs text-muted-foreground ph--magnifying-glass"
              />
            </InputGroup.Leading>
          </InputGroup>

          {filters}

          {showViewModes ? (
            <div className="flex items-center rounded-ui border border-border bg-surface-background p-0.5">
              {viewModes.map(item => {
                const isActive = mode === item.mode

                return (
                  <Button
                    key={item.mode}
                    variant={isActive ? 'soft' : 'ghost'}
                    intent={isActive ? 'primary' : 'gray'}
                    size="sm"
                    iconOnly
                    aria-label={`Afficher en mode ${item.label}`}
                    onPress={() => onModeChange?.(item.mode)}
                    className="size-8"
                  >
                    <span aria-hidden="true" className={cx('iconify', item.icon)} />
                  </Button>
                )
              })}
            </div>
          ) : null}

          {showUtilityActions ? (
            <>
              <Button
                variant="outline"
                intent="gray"
                size="sm"
                iconOnly
                aria-label="Filtrer"
              >
                <span aria-hidden="true" className="iconify ph--sliders-horizontal" />
              </Button>
              <Button variant="outline" intent="gray" size="sm" iconOnly aria-label="Trier">
                <span aria-hidden="true" className="iconify ph--arrows-down-up" />
              </Button>
              <Button
                variant="outline"
                intent="gray"
                size="sm"
                iconOnly
                aria-label="Exporter"
              >
                <span aria-hidden="true" className="iconify ph--download-simple" />
              </Button>
            </>
          ) : null}
          {actions}
        </div>
      </div>

      <div className={cx('min-h-0 flex-1 overflow-auto', contentClassName ?? 'p-4 lg:p-6')}>
        {children}
      </div>
    </section>
  )
}
