import { createContext, useContext } from 'react'
import type Lenis from 'lenis'

export type ScrollToTarget = string | number | HTMLElement

export type SmoothScrollContextValue = {
  lenis: Lenis | null
  scrollTo: (target: ScrollToTarget, options?: Parameters<Lenis['scrollTo']>[1]) => void
}

export const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null)

export function useSmoothScroll(): SmoothScrollContextValue {
  const context = useContext(SmoothScrollContext)
  if (!context) {
    throw new Error('useSmoothScroll must be used within a SmoothScrollProvider')
  }
  return context
}
