import { createContext, useContext } from 'react'

export type PageTransitionOptions = {
  replace?: boolean
}

export type PageTransitionContextValue = {
  transitionTo: (to: string, options?: PageTransitionOptions) => void
  startTransition: (to: string, label: string) => void
  isTransitioning: boolean
}

export const PageTransitionContext =
  createContext<PageTransitionContextValue | null>(null)

export function usePageTransition(): PageTransitionContextValue {
  const context = useContext(PageTransitionContext)
  if (!context) {
    throw new Error('usePageTransition must be used within PageTransitionProvider')
  }
  return context
}
