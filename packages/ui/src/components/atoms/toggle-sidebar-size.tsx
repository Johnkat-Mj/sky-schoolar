'use client'

import { Button } from '@schoolar/ui/jk/button'
import { useDashContext } from '../shell/dash-provider'

export function ToggleSidebarSize() {
  const { isResizedSidebar, resizeSidebar } = useDashContext()
  return (
    <div className="hidden lg:flex items-center">
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        aria-label={isResizedSidebar ? 'Déployer la navigation' : 'Réduire la navigation'}
        aria-expanded={isResizedSidebar}
        onPress={() => resizeSidebar()}
      >
        <span
          aria-hidden="true"
          className="iconify ph--sidebar-simple in-aria-expanded:rotate-180 ease-linear duration-300 transform"
        />
      </Button>
    </div>
  )
}
