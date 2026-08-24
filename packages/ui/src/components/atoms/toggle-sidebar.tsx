'use client'

import { Button } from '@schoolar/ui/jk/button'
import { useDashContext } from '../shell/dash-provider'

export function ToggleSidebar() {
  const { isOpenSidebar, openSidebar } = useDashContext()
  return (
    <div className="flex items-center lg:hidden">
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        aria-label="Ouvrir la navigation"
        aria-expanded={isOpenSidebar}
        onPress={() => openSidebar()}
      >
        <span className="iconify ph--list" />
      </Button>
    </div>
  )
}
