'use client'

import { cx } from '@schoolar/ui/lib/utils'
import type { ReactNode } from 'react'

export function DashPageWrapper({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cx(
        'border-x border-border bg-background flex-1 overflow-hidden overflow-y-auto px-3 py-6 sm:px-6',
        className,
      )}
    >
      {children}
    </div>
  )
}