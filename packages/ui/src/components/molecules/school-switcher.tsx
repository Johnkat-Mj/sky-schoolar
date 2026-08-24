'use client'

import { useState } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import {
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from '@schoolar/ui/jk/popover'
import { cx } from '@schoolar/ui/lib/utils'

import type { SchoolSummary } from '../shell/sidebar-types'

interface SchoolSwitcherProps {
  activeSchool: SchoolSummary
  schools?: SchoolSummary[]
  compact?: boolean
  className?: string
  onSchoolChange?: (schoolId: string) => void
}

export function SchoolSwitcher({
  activeSchool,
  schools = [activeSchool],
  compact = false,
  className,
  onSchoolChange,
}: SchoolSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button
        variant="none"
        size="none"
        iconOnly={compact}
        aria-label={`École active : ${activeSchool.name}`}
        className={cx(
          'min-w-0',
          compact
            ? 'size-9 rounded-ui'
            : 'h-auto w-full justify-start gap-3',
          className,
        )}
      >
        {!compact ? (
          <span className="min-w-0 flex-1 text-left">
            <span className="block truncate text-[11px] font-semibold text-fg-title">
              {activeSchool.name}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-fg-muted">
              {activeSchool.location ?? activeSchool.code}
            </span>
          </span>
        ) : null}
        {!compact ? (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-ui bg-background text-fg-muted ring-1 ring-border">
            <span aria-hidden="true" className="iconify ph--caret-up-down text-xs" />
          </span>
        ) : null}
      </Button>
      <PopoverContent
        placement="bottom start"
        className="w-[min(20rem,calc(100vw-1.5rem))] max-w-none overflow-hidden p-0 shadow-lg"
      >
        <PopoverHeader className="flex-row items-center gap-3 border-b border-border bg-surface-background px-3 py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-ui bg-primary/10 text-primary ring-1 ring-primary/15">
            <span aria-hidden="true" className="iconify ph--buildings text-base" />
          </span>
          <span className="min-w-0">
            <PopoverTitle className="text-sm">Changer d’école</PopoverTitle>
            <PopoverDescription className="mt-0.5 text-[11px] text-fg-muted">
              {schools.length} établissements accessibles
            </PopoverDescription>
          </span>
        </PopoverHeader>
        <PopoverBody className="space-y-1.5 p-2">
          {schools.map(school => {
            const isActive = school.id === activeSchool.id
            return (
              <Button
                key={school.id}
                variant="none"
                size="none"
                aria-pressed={isActive}
                className={cx(
                  'group flex h-auto w-full justify-start gap-3 rounded-ui border px-2.5 py-2.5 text-left transition-colors',
                  isActive
                    ? 'border-primary/20 bg-primary/8'
                    : 'border-transparent hover:border-border hover:bg-surface-background',
                )}
                onPress={() => {
                  onSchoolChange?.(school.id)
                  setIsOpen(false)
                }}
              >
                <span
                  className={cx(
                    'flex size-9 shrink-0 items-center justify-center rounded-ui text-xs font-bold ring-1',
                    isActive
                      ? 'bg-primary text-white ring-primary'
                      : 'bg-surface-background text-fg-title ring-border',
                  )}
                >
                  {school.code.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-fg-title">
                    {school.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-fg-muted">
                    {school.location ?? school.code}
                  </span>
                </span>
                {isActive ? (
                  <span
                    aria-label="École active"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success/10 text-success"
                  >
                    <span aria-hidden="true" className="iconify ph--check text-xs" />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="iconify ph--arrow-right shrink-0 text-fg-muted opacity-0 transition-opacity group-hover:opacity-100"
                  />
                )}
              </Button>
            )
          })}
        </PopoverBody>
      </PopoverContent>
    </Popover>
  )
}
