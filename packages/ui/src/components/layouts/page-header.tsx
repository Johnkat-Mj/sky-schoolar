'use client'

import { cx } from '@schoolar/ui/lib/utils'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  icon: string
  children?: ReactNode
  className?: string
}

export function PageHeader({ title, icon, children, className }: PageHeaderProps) {
  return (
    <div
      className={cx(
        'flex items-center border-b border-border-strong/60 py-3 md:justify-between',
        className,
      )}
    >
      <div className="flex items-center">
        <span className="d-flex-place-center size-9">
          <span className={`iconify ${icon} size-4`} aria-hidden="true" />
        </span>
        {title}
      </div>
      {children}
    </div>
  )
}