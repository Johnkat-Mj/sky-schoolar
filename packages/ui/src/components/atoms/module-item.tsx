'use client'

import type { MouseEventHandler, ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import { Icon } from '@schoolar/ui/jk/icon'
import { Tooltip, TooltipContent } from '@schoolar/ui/jk/tooltip'

interface ModuleItemProps {
  text: string
  icon: string
  href: string
  isActive: boolean
  showTooltip?: boolean
  onMouseEnter?: MouseEventHandler<HTMLLIElement>
  onMouseLeave?: MouseEventHandler<HTMLLIElement>
  onMouseDown?: MouseEventHandler<HTMLLIElement>
  /** Render-prop used to wrap the link with the host router's <Link>. */
  renderLink?: (props: {
    'href': string
    'children': ReactNode
    'className': string
    'data-state'?: string
  }) => ReactNode
}

export function ModuleItem({
  text,
  icon,
  href,
  isActive,
  showTooltip = true,
  onMouseEnter,
  onMouseLeave,
  onMouseDown,
  renderLink,
}: ModuleItemProps) {
  const linkClass =
    'relative z-30 flex items-center size-10 d-flex-place-center hover:bg-muted/80 fx-active:bg-background fx-active:text-primary ring ring-transparent fx-active:ring-border-strong/50 rounded-ui ease-linear duration-200'
  const trigger = renderLink ? (
    renderLink({
      href,
      'data-state': isActive ? 'active' : 'inactive',
      'className': linkClass,
      'children': (
        <>
          <Icon name={icon} />
          <span className="sr-only">{text}</span>
        </>
      ),
    })
  ) : (
    <Button variant="none" size="none">
      <a className={linkClass} href={href} data-state={isActive ? 'active' : 'inactive'}>
        <Icon name={icon} />
        <span className="sr-only">{text}</span>
      </a>
    </Button>
  )

  return (
    <li
      className="flex items-center"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseDown={onMouseDown}
    >
      {showTooltip ? (
        <Tooltip>
          {trigger}
          <TooltipContent placement="right" className="text-muted-foreground">
            {text}
          </TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
    </li>
  )
}
