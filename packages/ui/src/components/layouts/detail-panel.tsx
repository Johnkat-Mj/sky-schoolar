'use client'

import type { ReactNode } from 'react'

import { Button } from '@schoolar/ui/jk/button'
import { cx } from '@schoolar/ui/lib/utils'

import { useDashContext } from '../shell/dash-provider'

interface DetailPanelProps {
  children: ReactNode
  className?: string
  ariaLabel?: string
}

export function DetailPanel({
  children,
  className,
  ariaLabel = 'Panneau de détail',
}: DetailPanelProps) {
  const { isDetailPanelOpen, closeDetailPanel } = useDashContext()

  return (
    <>
      <Button
        variant="none"
        intent="none"
        size="none"
        aria-label="Fermer le panneau de détail"
        onPress={closeDetailPanel}
        data-state={isDetailPanelOpen ? 'open' : 'closed'}
        className="invisible fixed inset-0 z-50 bg-dark/35 opacity-0 backdrop-blur-[1px] transition-[opacity,visibility] duration-300 ease-out fx-open:visible fx-open:opacity-100 motion-reduce:transition-none lg:hidden"
      />
      <aside
        aria-label={ariaLabel}
        data-state={isDetailPanelOpen ? 'open' : 'closed'}
        className={cx(
          'invisible pointer-events-none fixed inset-y-0 right-0 z-[51] flex w-full translate-x-[calc(100%+1rem)] flex-col border-l border-border bg-background opacity-0 shadow-xl will-change-transform',
          'transition-[transform,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fx-open:visible fx-open:pointer-events-auto fx-open:translate-x-0 fx-open:opacity-100 motion-reduce:transition-none',
          'sm:inset-y-2 sm:right-2 sm:max-w-md sm:rounded-ui sm:border',
          className,
        )}
      >
        {children}
      </aside>
    </>
  )
}

interface DetailPanelHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  status?: ReactNode
  actions?: ReactNode
}

export function DetailPanelHeader({
  eyebrow,
  title,
  description,
  status,
  actions,
}: DetailPanelHeaderProps) {
  const { closeDetailPanel } = useDashContext()

  return (
    <div className="border-b border-border px-4 py-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-muted">
              {eyebrow}
            </p>
          ) : null}
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold text-fg-title">{title}</h2>
            {status}
          </div>
          {description ? <p className="mt-1 text-sm text-fg-muted">{description}</p> : null}
        </div>
        {actions}
        <Button
          variant="ghost"
          intent="gray"
          size="sm"
          iconOnly
          aria-label="Fermer le détail"
          onPress={closeDetailPanel}
        >
          <span aria-hidden="true" className="iconify ph--x" />
        </Button>
      </div>
    </div>
  )
}

export function DetailPanelBody({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={cx('min-h-0 flex-1 overflow-y-auto p-4', className)}>{children}</div>
}

export function ActionFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        'mt-auto flex items-center justify-end gap-2 border-t border-border bg-background px-4 py-3',
        className,
      )}
    >
      {children}
    </div>
  )
}
