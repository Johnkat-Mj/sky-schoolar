'use client'

import { cx } from '@schoolar/ui/lib/utils'
import type { ReactNode } from 'react'
import { useDashContext } from '../shell/dash-provider'

export function DashMainWrapper({ children }: { children: ReactNode }) {
  const { isResizedSidebar } = useDashContext()
  return (
    <main
      data-resized={isResizedSidebar ? 'true' : 'false'}
      className={cx(
        'h-dvh overflow-hidden',
        'lg:ml-auto lg:h-svh lg:w-[calc(100vw-21rem)]',
        'flex flex-col',
        'lg:fx-resized:w-[calc(100vw-(--spacing(17)))]',
        'bg-dash-background  duration-300 ease-linear',
        'px-1 pb-20 lg:pr-2 lg:pb-2 lg:pl-0',
      )}
    >
      {children}
    </main>
  )
}
