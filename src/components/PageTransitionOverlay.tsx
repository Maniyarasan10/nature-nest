import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { photo } from '../data/curatedImages'
import type { PropertyImage } from '../data/propertyImages'
import { pageLinks, routes } from '../data/site'
import { useSmoothScroll } from './smooth-scroll-context'
import { PageTransitionContext } from './page-transition-context'
import type { PageTransitionOptions } from './page-transition-context'

gsap.registerPlugin(ScrollTrigger)

const transitionImageByPath: Record<string, PropertyImage> = {
  [routes.home]: photo(7),
  [routes.suites]: photo(1),
  [routes.explore]: photo(13),
  [routes.gallery]: photo(20),
  [routes.reserve]: photo(16),
}

const defaultTransitionImage = transitionImageByPath[routes.home]

const stripeCount = 6
const stripeIndices = Array.from({ length: stripeCount }, (_, index) => index)

type TransitionTarget = {
  path: string
  search: string
  hash: string
  href: string
}

type TransitionControls = {
  play: (target: TransitionTarget, options?: PageTransitionOptions) => void
  playFallback: () => void
}

const parseTarget = (to: string): TransitionTarget => {
  const url = new URL(to, window.location.origin)
  return {
    path: url.pathname,
    search: url.search,
    hash: url.hash.replace('#', ''),
    href: `${url.pathname}${url.search}${url.hash}`,
  }
}

const labelForPath = (path: string) =>
  pageLinks.find((link) => link.to === path)?.label ?? 'Nature Nest In'

type PageTransitionProviderProps = {
  children: ReactNode
}

export function PageTransitionProvider({
  children,
}: PageTransitionProviderProps) {
  const { lenis } = useSmoothScroll()
  const navigate = useNavigate()
  const location = useLocation()
  const overlayRef = useRef<HTMLDivElement>(null)
  const labelTextRef = useRef<HTMLParagraphElement>(null)
  const controlsRef = useRef<TransitionControls | null>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const lenisRef = useRef(lenis)
  const navigateRef = useRef(navigate)
  const transitioningRef = useRef(false)
  const previousLocationRef = useRef({
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
  })
  const [destination, setDestination] = useState('Nature Nest In')
  const [status, setStatus] = useState('')
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    lenisRef.current = lenis
  }, [lenis])

  useEffect(() => {
    navigateRef.current = navigate
  }, [navigate])

  useEffect(() => {
    const sources = new Set<string>()
    Object.values(transitionImageByPath).forEach((image) => {
      sources.add(image.src)
    })
    sources.forEach((src) => {
      const image = new Image()
      image.src = src
    })
  }, [])

  useEffect(() => {
    const page = pageLinks.find((link) => link.to === location.pathname)
    if (page) document.title = page.title
  }, [location.pathname])

  const setTransitionLabel = useCallback((path: string) => {
    const label = labelForPath(path)
    setDestination(label)
    if (labelTextRef.current) labelTextRef.current.textContent = label
  }, [])

  const resetScroll = useCallback(() => {
    const instance = lenisRef.current
    if (instance) {
      instance.scrollTo(0, { immediate: true, force: true })
    }
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [])

  const focusMain = useCallback(() => {
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [])

  useGSAP(
    () => {
      const overlay = overlayRef.current
      if (!overlay) return

      const panels = gsap.utils.toArray<HTMLElement>(
        overlay.querySelectorAll('[data-transition-panel]'),
      )
      const label = overlay.querySelector<HTMLElement>(
        '[data-transition-label]',
      )
      if (!label) return

      const imageEls = gsap.utils.toArray<HTMLImageElement>(
        overlay.querySelectorAll('[data-transition-image]'),
      )

      const applyImages = (path: string) => {
        const image = transitionImageByPath[path] ?? defaultTransitionImage
        imageEls.forEach((element) => {
          if (element.getAttribute('src') !== image.src) {
            element.setAttribute('src', image.src)
          }
        })
      }

      gsap.set(overlay, { autoAlpha: 0, pointerEvents: 'none' })
      gsap.set(panels, { yPercent: 100 })
      gsap.set(label, { autoAlpha: 0, y: 14 })

      const finish = () => {
        transitioningRef.current = false
        setIsTransitioning(false)
        setStatus('')
        lenisRef.current?.start()
        window.setTimeout(focusMain, 50)
      }

      const refresh = () => {
        window.requestAnimationFrame(() => {
          ScrollTrigger.refresh()
          window.requestAnimationFrame(() => ScrollTrigger.refresh())
        })
      }

      const playFallback = () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          resetScroll()
          refresh()
          focusMain()
          return
        }

        timelineRef.current?.kill()
        transitioningRef.current = true
        setIsTransitioning(true)
        lenisRef.current?.stop()

        applyImages(window.location.pathname)
        resetScroll()
        gsap.set(overlay, { autoAlpha: 1, pointerEvents: 'auto' })
        gsap.set(panels, { yPercent: 0 })
        gsap.set(label, { autoAlpha: 1, y: 0 })
        refresh()

        const timeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: finish,
        })
        timelineRef.current = timeline

        timeline
          .to(label, {
            autoAlpha: 0,
            y: -10,
            duration: 0.28,
            ease: 'power2.in',
            delay: 0.08,
          })
          .to(
            panels,
            {
              yPercent: -100,
              duration: 0.62,
              stagger: 0.04,
              ease: 'expo.inOut',
            },
            0.14,
          )
          .set(overlay, { autoAlpha: 0, pointerEvents: 'none' })
      }

      const play = (target: TransitionTarget, options?: PageTransitionOptions) => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          resetScroll()
          navigateRef.current(target.href, { replace: options?.replace })
          window.requestAnimationFrame(() => {
            refresh()
            focusMain()
          })
          return
        }

        timelineRef.current?.kill()
        transitioningRef.current = true
        setIsTransitioning(true)
        setTransitionLabel(target.path)
        applyImages(target.path)
        setStatus(`Navigating to ${labelForPath(target.path)}`)
        lenisRef.current?.stop()

        const timeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: finish,
        })
        timelineRef.current = timeline

        timeline
          .set(overlay, { autoAlpha: 1, pointerEvents: 'auto' })
          .set(panels, { yPercent: 100 })
          .set(label, { autoAlpha: 0, y: 14 })
          .to(panels, {
            yPercent: 0,
            duration: 0.5,
            stagger: 0.045,
            ease: 'power3.inOut',
          })
          .to(
            label,
            { autoAlpha: 1, y: 0, duration: 0.42, ease: 'power2.out' },
            '-=0.26',
          )
          .addLabel('covered')
          .call(
            () => {
              lenisRef.current?.stop()
              resetScroll()
              navigateRef.current(target.href, { replace: options?.replace })
              refresh()
            },
            [],
            'covered',
          )
          .to({}, { duration: 0.28 }, 'covered')
          .addLabel('reveal')
          .to(label, {
            autoAlpha: 0,
            y: -10,
            duration: 0.28,
            ease: 'power2.in',
          }, 'reveal')
          .to(
            panels,
            {
              yPercent: -100,
              duration: 0.62,
              stagger: 0.04,
              ease: 'expo.inOut',
            },
            'reveal',
          )
          .set(overlay, { autoAlpha: 0, pointerEvents: 'none' })
      }

      controlsRef.current = { play, playFallback }

      return () => {
        controlsRef.current = null
        timelineRef.current?.kill()
        timelineRef.current = null
        gsap.killTweensOf([overlay, ...panels, label])
      }
    },
    { scope: overlayRef },
  )

  useLayoutEffect(() => {
    const previous = previousLocationRef.current
    const next = {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
    }
    if (
      previous.pathname === next.pathname &&
      previous.search === next.search &&
      previous.hash === next.hash
    ) {
      return
    }

    previousLocationRef.current = next
    if (transitioningRef.current) return

    setTransitionLabel(location.pathname)
    if (location.pathname === '/' && !location.hash) {
      resetScroll()
      focusMain()
      return
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      resetScroll()
      focusMain()
      return
    }

    controlsRef.current?.playFallback()
  }, [
    focusMain,
    location.hash,
    location.pathname,
    location.search,
    resetScroll,
    setTransitionLabel,
  ])

  const transitionTo = useCallback(
    (to: string, options?: PageTransitionOptions) => {
      const target = parseTarget(to)

      if (
        target.path === window.location.pathname &&
        target.search === window.location.search
      ) {
        if (target.hash) {
          const element = document.getElementById(target.hash)
          if (element) {
            if (lenisRef.current) {
              lenisRef.current.scrollTo(element)
            } else {
              element.scrollIntoView({ behavior: 'smooth' })
            }
          }
          return
        }

        if (lenisRef.current) {
          lenisRef.current.scrollTo(0)
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
        return
      }

      if (transitioningRef.current) return

      if (!controlsRef.current) {
        navigateRef.current(target.href, { replace: options?.replace })
        resetScroll()
        return
      }

      controlsRef.current.play(target, options)
    },
    [resetScroll],
  )

  return (
    <PageTransitionContext.Provider
      value={{ transitionTo, isTransitioning }}
    >
      {children}
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      <div
        ref={overlayRef}
        data-page-transition
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[150] overflow-hidden"
        style={{ visibility: 'hidden' }}
      >
        <div className="absolute inset-0 flex">
          {stripeIndices.map((index) => (
            <div
              key={index}
              className="relative h-full flex-1 overflow-hidden"
            >
              <div
                data-transition-panel
                className="absolute inset-0 [will-change:transform]"
              >
                <img
                  src={defaultTransitionImage.src}
                  data-transition-image
                  alt=""
                  aria-hidden="true"
                  className="absolute top-0 h-full object-cover"
                  style={{
                    width: `${stripeCount * 100}%`,
                    maxWidth: 'none',
                    left: `-${index * 100}%`,
                  }}
                />
                <div className="absolute inset-0 bg-banyan/10" />
              </div>
            </div>
          ))}
        </div>

        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div
            data-transition-label
            className="border border-banyan/15 bg-limestone px-8 py-6 text-center"
          >
            <p className="micro-label text-terracotta-ink">Arriving</p>
            <p
              ref={labelTextRef}
              className="mt-2 font-display text-[clamp(2rem,5vw,3.5rem)] leading-none text-banyan"
            >
              {destination}
            </p>
            <p className="micro-label mt-3 text-lichen">
              Nature Nest In · Auroville
            </p>
          </div>
        </div>
      </div>
    </PageTransitionContext.Provider>
  )
}
