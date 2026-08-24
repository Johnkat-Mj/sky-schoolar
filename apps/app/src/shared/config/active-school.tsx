import { createContext, useContext, type ReactNode } from 'react'
import type { PermissionContext } from './permissions'

interface ActiveSchoolContextValue extends PermissionContext {
  schoolId: string | null
  schoolSlug: string
}

const ActiveSchoolContext = createContext<ActiveSchoolContextValue | null>(null)

export function ActiveSchoolProvider({
  children,
  value,
}: {
  children: ReactNode
  value: ActiveSchoolContextValue
}) {
  return <ActiveSchoolContext.Provider value={value}>{children}</ActiveSchoolContext.Provider>
}

export function useActiveSchool() {
  const context = useContext(ActiveSchoolContext)
  if (!context) throw new Error('useActiveSchool must be used inside ActiveSchoolProvider')
  return context
}

export { hasSchoolPermission } from './permissions'
