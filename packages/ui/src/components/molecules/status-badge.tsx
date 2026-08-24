import type { ReactNode } from 'react'

import { cx } from '@schoolar/ui/lib/utils'

export type StatusBadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

const toneClasses: Record<StatusBadgeTone, string> = {
  neutral: 'bg-muted text-fg-muted ring-border-strong/50',
  info: 'bg-info/10 text-info ring-info/20',
  success: 'bg-success/10 text-success ring-success/20',
  warning: 'bg-warning/10 text-warning ring-warning/20',
  danger: 'bg-destructive/10 text-destructive ring-destructive/20',
}

interface StatusBadgeProps {
  children: ReactNode
  tone?: StatusBadgeTone
  dot?: boolean
  className?: string
}

export function StatusBadge({
  children,
  tone = 'neutral',
  dot = false,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium ring-1 ring-inset',
        toneClasses[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}
