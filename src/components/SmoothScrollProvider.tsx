import { useCallback, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import {
  SmoothScrollContext,
  type ScrollToTarget,
  type SmoothScrollContextValue,
} from './smooth-scroll-context'

gsap.registerPlugin(ScrollTrigger)

type SmoothScrollProviderProps = {
  children: ReactNode
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const scope = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Desktop/fine-pointer only: avoid Lenis + native touch scroll contention on mobile.
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px) and (pointer: fine)', () => {
        const instance = new Lenis({
          autoRaf: false,
          duration: 1.1,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        })

        lenisRef.current = instance
        setLenis(instance)

        instance.on('scroll', ScrollTrigger.update)

        const raf = (time: number) => {
          instance.raf(time * 1000)
        }

        const onResize = () => ScrollTrigger.refresh()

        gsap.ticker.add(raf)
        gsap.ticker.lagSmoothing(0)
        window.addEventListener('resize', onResize)
        window.addEventListener('orientationchange', onResize)
        ScrollTrigger.refresh()

        return () => {
          window.removeEventListener('resize', onResize)
          window.removeEventListener('orientationchange', onResize)
          gsap.ticker.remove(raf)
          gsap.ticker.lagSmoothing(500, 33)
          instance.destroy()
          lenisRef.current = null
          setLenis(null)
        }
      })

      // Mobile/coarse pointer: native scroll, keep refresh clean on viewport changes.
      mm.add('(prefers-reduced-motion: no-preference) and ((max-width: 767px) or (pointer: coarse))', () => {
        const onResize = () => ScrollTrigger.refresh()
        window.addEventListener('orientationchange', onResize)
        const t = window.setTimeout(() => ScrollTrigger.refresh(), 120)
        return () => {
          window.clearTimeout(t)
          window.removeEventListener('orientationchange', onResize)
        }
      })

      return () => mm.revert()
    },
    { scope },
  )

  const scrollTo = useCallback(
    (target: ScrollToTarget, options?: Parameters<Lenis['scrollTo']>[1]) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, options)
        return
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target })
      } else if (typeof target === 'string') {
        document.querySelector(target)?.scrollIntoView()
      } else {
        target.scrollIntoView()
      }
    },
    [],
  )

  const value: SmoothScrollContextValue = { lenis, scrollTo }

  return (
    <SmoothScrollContext.Provider value={value}>
      <div ref={scope} className="relative">
        {children}
      </div>
    </SmoothScrollContext.Provider>
  )
}
