'use client'

import { createContext, useContext, useReducer, type ReactNode } from 'react'

interface DashState {
  isOpenSidebar: boolean
  isResizedSidebar: boolean
  isDetailPanelOpen: boolean
}

type DashAction =
  | { type: 'OPEN_SIDEBAR' }
  | { type: 'CLOSE_SIDEBAR' }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'RESIZE_SIDEBAR' }
  | { type: 'OPEN_DETAIL_PANEL' }
  | { type: 'CLOSE_DETAIL_PANEL' }
  | { type: 'TOGGLE_DETAIL_PANEL' }

const INITIAL_STATE: DashState = {
  isOpenSidebar: false,
  isResizedSidebar: false,
  isDetailPanelOpen: false,
}

function dashReducer(state: DashState, action: DashAction): DashState {
  switch (action.type) {
    case 'OPEN_SIDEBAR':
      return { ...state, isOpenSidebar: true }
    case 'CLOSE_SIDEBAR':
      return { ...state, isOpenSidebar: false }
    case 'TOGGLE_SIDEBAR':
      return { ...state, isOpenSidebar: !state.isOpenSidebar }
    case 'RESIZE_SIDEBAR':
      return { ...state, isResizedSidebar: !state.isResizedSidebar }
    case 'OPEN_DETAIL_PANEL':
      return { ...state, isDetailPanelOpen: true }
    case 'CLOSE_DETAIL_PANEL':
      return { ...state, isDetailPanelOpen: false }
    case 'TOGGLE_DETAIL_PANEL':
      return { ...state, isDetailPanelOpen: !state.isDetailPanelOpen }
    default:
      return state
  }
}

export interface DashContextValue extends DashState {
  openSidebar: () => void
  closeSidebar: () => void
  toggleSidebar: () => void
  resizeSidebar: () => void
  openDetailPanel: () => void
  closeDetailPanel: () => void
  toggleDetailPanel: () => void
}

const DashContext = createContext<DashContextValue | null>(null)

export function DashProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(dashReducer, INITIAL_STATE)

  const value: DashContextValue = {
    ...state,
    openSidebar: () => dispatch({ type: 'OPEN_SIDEBAR' }),
    closeSidebar: () => dispatch({ type: 'CLOSE_SIDEBAR' }),
    toggleSidebar: () => dispatch({ type: 'TOGGLE_SIDEBAR' }),
    resizeSidebar: () => dispatch({ type: 'RESIZE_SIDEBAR' }),
    openDetailPanel: () => dispatch({ type: 'OPEN_DETAIL_PANEL' }),
    closeDetailPanel: () => dispatch({ type: 'CLOSE_DETAIL_PANEL' }),
    toggleDetailPanel: () => dispatch({ type: 'TOGGLE_DETAIL_PANEL' }),
  }

  return <DashContext.Provider value={value}>{children}</DashContext.Provider>
}

export function useDashContext(): DashContextValue {
  const ctx = useContext(DashContext)
  if (!ctx) throw new Error('useDashContext must be used within DashProvider')
  return ctx
}
