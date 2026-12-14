import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { allGalleryImages } from '../data/propertyImages'
import { morphImage } from '../lib/imageMorph'
import type { ImageMorph } from '../lib/imageMorph'
import { useSmoothScroll } from './smooth-scroll-context'

gsap.registerPlugin(ScrollTrigger)

const layoutPattern = [
  'aspect-[4/5] lg:col-span-5 lg:row-span-6',
  'aspect-square lg:col-span-4 lg:row-span-4',
  'aspect-[3/4] lg:col-span-3 lg:row-span-7',
  'aspect-[4/3] lg:col-span-4 lg:row-span-5',
  'aspect-[4/5] lg:col-span-3 lg:row-span-4',
  'aspect-[16/10] lg:col-span-5 lg:row-span-5',
  'aspect-[3/4] lg:col-span-4 lg:row-span-6',
  'aspect-square lg:col-span-3 lg:row-span-4',
  'aspect-[4/3] lg:col-span-5 lg:row-span-5',
  'aspect-[4/5] lg:col-span-3 lg:row-span-6',
  'aspect-[16/10] lg:col-span-4 lg:row-span-4',
  'aspect-[3/4] lg:col-span-5 lg:row-span-6',
  'aspect-square lg:col-span-4 lg:row-span-4',
  'aspect-[4/5] lg:col-span-3 lg:row-span-5',
]

const layouts = allGalleryImages.map((_, index) => {
  if (index === 0) {
    return 'col-span-2 aspect-[16/10] lg:col-span-7 lg:row-span-8 lg:aspect-auto'
  }
  return `${layoutPattern[(index - 1) % layoutPattern.length]} lg:aspect-auto`
})

const count = allGalleryImages.length

type GalleryMasonryProps = {
  showIntro?: boolean
}

export function GalleryMasonry({ showIntro = true }: GalleryMasonryProps) {
  const { lenis } = useSmoothScroll()
  const scope = useRef<HTMLElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const lightboxImageRef = useRef<HTMLImageElement>(null)
  const sourceImageRef = useRef<HTMLImageElement | null>(null)
  const openMorphRef = useRef<ImageMorph | null>(null)
  const closeMorphRef = useRef<ImageMorph | null>(null)
  const closingRef = useRef(false)
  const lastFocused = useRef<HTMLElement | null>(null)

  const isOpen = active !== null
  const activeImage = active === null ? null : allGalleryImages[active]

  const getTileImage = (index: number) => {
    const tiles = scope.current?.querySelectorAll<HTMLElement>(
      '[data-gallery-tile]',
    )
    return tiles?.[index]?.querySelector<HTMLImageElement>('img') ?? null
  }

  const open = (index: number, trigger?: HTMLButtonElement) => {
    closeMorphRef.current?.cancel()
    closeMorphRef.current = null
    closingRef.current = false
    sourceImageRef.current = getTileImage(index)
    lastFocused.current =
      trigger ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null)
    setActive(index)
  }

  const closeLightbox = useCallback(() => {
    if (!isOpen || closingRef.current) return

    closingRef.current = true
    openMorphRef.current?.cancel()
    openMorphRef.current = null

    const source = sourceImageRef.current
    const target = lightboxImageRef.current

    if (!source || !target) {
      setActive(null)
      closingRef.current = false
      return
    }

    closeMorphRef.current = morphImage({
      from: target,
      to: source,
      duration: 0.9,
      onComplete: () => {
        closeMorphRef.current = null
        closingRef.current = false
        setActive(null)
      },
    })
  }, [isOpen])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const tweens: gsap.core.Tween[] = []
      let triggers: ScrollTrigger[] = []

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tiles = gsap.utils.toArray<HTMLElement>('[data-gallery-tile]')
        gsap.set(tiles, { autoAlpha: 0, y: 28 })

        triggers = ScrollTrigger.batch(tiles, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => {
            const tileTween = gsap.fromTo(
              batch,
              { autoAlpha: 0, y: 28 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 1,
                stagger: 0.06,
                ease: 'power3.out',
                overwrite: true,
              },
            )
            tweens.push(tileTween)

            batch.forEach((tile) => {
              const image = (tile as HTMLElement).querySelector('img')
              if (!image) return
              const imageTween = gsap.fromTo(
                image,
                { clipPath: 'inset(0 0 100% 0)', scale: 1.07 },
                {
                  clipPath: 'inset(0 0 0% 0)',
                  scale: 1,
                  duration: 1.35,
                  ease: 'expo.out',
                  overwrite: true,
                },
              )
              tweens.push(imageTween)
            })
          },
        })

        return () => {
          triggers.forEach((trigger) => trigger.kill())
          tweens.forEach((tween) => tween.kill())
          triggers = []
          tweens.length = 0
        }
      })

      return () => mm.revert()
    },
    { scope },
  )

  useEffect(() => {
    if (active === null) return
    sourceImageRef.current = getTileImage(active)
  }, [active])

  useLayoutEffect(() => {
    if (!isOpen) return

    const source = sourceImageRef.current
    const target = lightboxImageRef.current
    if (!source || !target) return

    let frame = 0
    let morph: ImageMorph | null = null

    frame = window.requestAnimationFrame(() => {
      morph = morphImage({ from: source, to: target, duration: 1.05 })
      openMorphRef.current = morph
    })

    return () => {
      window.cancelAnimationFrame(frame)
      morph?.cancel()
      if (openMorphRef.current === morph) openMorphRef.current = null
    }
  }, [isOpen])

  useEffect(
    () => () => {
      openMorphRef.current?.cancel()
      closeMorphRef.current?.cancel()
    },
    [],
  )

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis?.stop()

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeLightbox()
        return
      }

      if (closingRef.current) return

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        setActive((value) =>
          value === null ? value : (value + 1) % count,
        )
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setActive((value) =>
          value === null ? value : (value - 1 + count) % count,
        )
        return
      }

      if (event.key !== 'Tab') return

      const focusables = [
        closeRef.current,
        previousRef.current,
        nextRef.current,
      ].filter((element): element is HTMLButtonElement => element !== null)
      if (focusables.length === 0) return

      const currentIndex = focusables.indexOf(
        document.activeElement as HTMLButtonElement,
      )
      const offset = event.shiftKey ? -1 : 1
      const nextIndex =
        currentIndex === -1
          ? 0
          : (currentIndex + offset + focusables.length) % focusables.length
      event.preventDefault()
      focusables[nextIndex]?.focus()
    }

    window.addEventListener('keydown', onKey)

    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      lenis?.start()
      window.setTimeout(() => lastFocused.current?.focus(), 0)
    }
  }, [closeLightbox, isOpen, lenis])

  const step = (direction: number) => {
    setActive((value) =>
      value === null ? value : (value + direction + count) % count,
    )
  }

  return (
    <section
      id="gallery"
      ref={scope}
      className="relative overflow-hidden bg-travertine py-section"
    >
      <div className="editorial-container">
        {showIntro ? (
          <div className="grid gap-9 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-6">
              <p className="micro-label text-terracotta-ink">The gallery</p>
              <h2
                data-reveal
                className="mt-6 max-w-[13ch] text-display-2 text-banyan"
              >
                A house, seen slowly.
              </h2>
            </div>

            <div className="lg:col-span-4 lg:col-start-9">
              <p data-reveal className="max-w-md text-sm leading-relaxed text-lichen">
                Every balcony, bedroom, garden turn, and quiet threshold in the
                property's own photographic record. A journal of red earth and
                unhurried coastal light.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={(event) => open(0, event.currentTarget)}
                  className="hairline inline-flex items-center gap-2 px-4 py-3 text-[0.66rem] font-medium uppercase tracking-[0.18em] text-banyan transition-colors duration-500 ease-serenity hover:border-banyan hover:text-terracotta-ink"
                >
                  Open the full series
                  <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <span className="micro-label text-lichen">
                  {count} photographs
                </span>
              </div>
            </div>
          </div>
        ) : null}

        <div
          className={`grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[3.5rem] lg:grid-cols-12 ${
            showIntro ? 'mt-14' : ''
          }`}
        >
          {allGalleryImages.map((image, index) => {
            const number = String(index + 1).padStart(2, '0')
            return (
              <button
                key={`${image.src}-${index}`}
                type="button"
                data-gallery-tile
                onClick={(event) => open(index, event.currentTarget)}
                aria-label={`Open photograph ${number}: ${image.alt}`}
                className={`group relative block overflow-hidden bg-travertine text-left ${layouts[index]}`}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="h-full w-full object-cover transition-transform duration-[1.4s] ease-serenity group-hover:scale-[1.035]"
                  loading="lazy"
                  decoding="async"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-banyan/80 via-banyan/20 to-transparent p-4 pt-16 text-limestone opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <span className="micro-label">View photograph</span>
                  <span className="micro-label">{number}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="absolute left-3 top-3 border border-limestone/30 bg-banyan/45 px-2 py-1 text-[0.58rem] tracking-[0.16em] tabular-nums text-limestone/85 opacity-100 transition-opacity duration-500 group-hover:opacity-0 lg:opacity-0"
                >
                  {number}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {activeImage !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property photograph gallery"
          className="lightbox-enter fixed inset-0 z-[130] flex flex-col bg-banyan/95 text-limestone"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
            <p className="micro-label text-limestone/60">
              Nature Nest In · Photographs
            </p>
            <div className="flex items-center gap-4">
              <span aria-live="polite" className="micro-label tabular-nums text-limestone/60">
                {String((active ?? 0) + 1).padStart(2, '0')} / {count}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close gallery"
                className="flex h-10 w-10 items-center justify-center border border-limestone/25 transition-colors duration-500 hover:border-limestone hover:text-terracotta"
              >
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            onClick={(event) => {
              if (event.target === event.currentTarget) closeLightbox()
            }}
            className="relative flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 pb-2 sm:px-8"
          >
            <button
              ref={previousRef}
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photograph"
              className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-limestone/25 bg-banyan/60 transition-colors duration-500 hover:border-limestone hover:text-terracotta sm:left-6"
            >
              <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>

            <figure className="flex max-h-full w-full flex-col items-center gap-4">
              <img
                ref={lightboxImageRef}
                key={activeImage.src}
                src={activeImage.src}
                alt={activeImage.alt}
                className="max-h-[68svh] w-auto max-w-full object-contain"
              />
              <figcaption className="max-w-2xl text-left text-sm leading-relaxed text-limestone/70">
                {activeImage.alt}
              </figcaption>
            </figure>

            <button
              ref={nextRef}
              type="button"
              onClick={() => step(1)}
              aria-label="Next photograph"
              className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-limestone/25 bg-banyan/60 transition-colors duration-500 hover:border-limestone hover:text-terracotta sm:right-6"
            >
              <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 pb-6 sm:px-8">
            <p className="micro-label text-limestone/60">
              Auroville · Pondicherry
            </p>
            <p className="micro-label text-limestone/60">
              Use ← → to browse
            </p>
          </div>
        </div>
      ) : null}
    </section>
  )
}
