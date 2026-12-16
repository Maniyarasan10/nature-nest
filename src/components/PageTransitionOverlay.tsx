import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocation, useNavigate } from 'react-router-dom'
import { buildingImages, campfireImages, familySuiteImages, outerSittingImages } from '../data/propertyImages'
import { routes, type RoutePath } from '../data/site'
import {
  PageTransitionContext,
  type PageTransitionContextValue,
  type PageTransitionOptions,
} from './page-transition-context'

gsap.registerPlugin(ScrollTrigger)

type PageTransitionProviderProps = {
  children: ReactNode
}

const TRANSITION_DURATION_MS = 1200
const NAVIGATE_AT_MS = 560

const routeImages: Record<RoutePath, { src: string; alt: string }> = {
  [routes.home]: outerSittingImages[0] ?? buildingImages[0],
  [routes.suites]: familySuiteImages[0] ?? outerSittingImages[0],
  [routes.explore]: buildingImages[0] ?? outerSittingImages[0],
  [routes.house]: campfireImages[0] ?? outerSittingImages[0],
  [routes.reserve]: outerSittingImages[1] ?? outerSittingImages[0],
}

export function PageTransitionProvider({ children }: PageTransitionProviderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const overlayRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLParagraphElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const navigatingRef = useRef(false)
  const [active, setActive] = useState(false)
  const [label, setLabel] = useState<string>('')
  const [image, setImage] = useState(routeImages[routes.home])

  useGSAP(
    () => {
      const overlay = overlayRef.current
      if (!overlay) return
      gsap.set(overlay, { autoAlpha: 0, pointerEvents: 'none' })
      const imageEl = imageRef.current
      const veilEl = veilRef.current
      const labelEl = labelRef.current
      const lineEl = lineRef.current
      if (imageEl) gsap.set(imageEl, { scale: 1.08, yPercent: 4, autoAlpha: 0 })
      if (veilEl) gsap.set(veilEl, { autoAlpha: 0 })
      if (labelEl) gsap.set(labelEl, { y: 24, autoAlpha: 0 })
      if (lineEl) gsap.set(lineEl, { scaleX: 0, transformOrigin: 'left center' })
    },
    { scope: overlayRef },
  )

  useEffect(() => {
    if (!navigatingRef.current) return
    navigatingRef.current = false
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    ScrollTrigger.refresh()
  }, [location.pathname, location.search])

  const startTransition = useCallback(
    (to: string, nextLabel: string, options?: PageTransitionOptions) => {
      if (active) return
      const [path, hash] = to.split('#')
      const targetPath = (path || routes.home) as RoutePath
      const currentPath = location.pathname
      const currentSearch = location.search

      if (targetPath === currentPath && hash) {
        const el = document.getElementById(hash)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
      if (targetPath === currentPath && !hash && !currentSearch) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      const nextImage = routeImages[targetPath] ?? routeImages[routes.home]
      setLabel(nextLabel)
      setImage(nextImage)

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const overlay = overlayRef.current
      const imageEl = imageRef.current
      const veilEl = veilRef.current
      const labelEl = labelRef.current
      const lineEl = lineRef.current
      if (!overlay || reduceMotion) {
        navigatingRef.current = true
        navigate(to, { replace: options?.replace })
        return
      }

      setActive(true)
      timelineRef.current?.kill()
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          setActive(false)
          gsap.set(overlay, { pointerEvents: 'none' })
        },
      })
      timelineRef.current = tl

      tl.set(overlay, { pointerEvents: 'auto' })
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, 0)
      if (imageEl) {
        tl.fromTo(imageEl, { scale: 1.08, yPercent: 4, autoAlpha: 0 }, { scale: 1, yPercent: 0, autoAlpha: 1, duration: 1.0, ease: 'expo.out' }, 0.05)
      }
      if (veilEl) tl.fromTo(veilEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.05)
      if (labelEl) tl.fromTo(labelEl, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.15)
      if (lineEl) tl.fromTo(lineEl, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.out' }, 0.2)

      tl.call(() => {
        navigatingRef.current = true
        navigate(to, { replace: options?.replace })
      }, [], NAVIGATE_AT_MS / 1000)

      tl.to(overlay, { autoAlpha: 0, duration: 0.55, ease: 'power2.inOut' }, 0.75)
    },
    [active, location.pathname, location.search, navigate],
  )

  const transitionTo = useCallback(
    (to: string, options?: PageTransitionOptions) => {
      const path = (to.split('#')[0] || routes.home) as RoutePath
      const labelMap: Record<string, string> = {
        [routes.home]: 'Sanctuary',
        [routes.suites]: 'Suites',
        [routes.explore]: 'Explore',
        [routes.house]: 'The House',
        [routes.reserve]: 'Reserve',
      }
      startTransition(to, labelMap[path] ?? 'Nature Nest In', options)
    },
    [startTransition],
  )

  useEffect(() => {
    if (!active) return
    const timeout = window.setTimeout(() => setActive(false), TRANSITION_DURATION_MS + 200)
    return () => window.clearTimeout(timeout)
  }, [active])

  const value: PageTransitionContextValue = { startTransition, transitionTo, isTransitioning: active }

  return (
    <PageTransitionContext.Provider value={value}>
      {children}
      <div ref={overlayRef} aria-hidden="true" className="fixed inset-0 z-[200]" style={{ visibility: 'hidden', opacity: 0 }}>
        <div ref={imageRef} className="absolute inset-0">
          <img src={image.src} alt="" className="h-full w-full object-cover" decoding="async" />
        </div>
        <div ref={veilRef} className="absolute inset-0 bg-banyan/55" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-limestone">
          <p ref={labelRef} className="font-display text-[clamp(2rem,6vw,4.5rem)] italic tracking-[-0.02em]">{label}</p>
          <div ref={lineRef} className="h-px w-24 bg-limestone/60" />
        </div>
      </div>
    </PageTransitionContext.Provider>
  )
}
