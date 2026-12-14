import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import { gardenAndAmenities, roomImages } from '../data/propertyImages'
import type { PropertyImage } from '../data/propertyImages'
import { rooms } from '../data/propertyData'
import type { RoomSpec } from '../data/propertyData'
import { morphImage } from '../lib/imageMorph'
import type { ImageMorph } from '../lib/imageMorph'
import { useBooking } from './booking-context'
import { useSmoothScroll } from './smooth-scroll-context'

type SuitePanel = {
  kind: 'suite'
  id: string
  name: string
  kicker: string
  view: string
  size: string
  guests: string
  image: PropertyImage
  cursorLabel: string
  room: RoomSpec
}

type GardenPanel = {
  kind: 'garden'
  id: string
  name: string
  kicker: string
  view: string
  size: string
  guests: string
  image: PropertyImage
  cursorLabel: string
}

type Panel = SuitePanel | GardenPanel

type SuiteDetail = {
  intro: string
  note: string
  images: PropertyImage[]
}

const suiteDetails: Record<string, SuiteDetail> = {
  'double-room': {
    intro:
      'A generous 646 sq. ft. room facing the garden, with a private balcony and a dining nook for slow breakfasts.',
    note: 'Balcony dining, garden access, and the artisanal coffee house are part of the everyday.',
    images: [roomImages[0], roomImages[2], roomImages[6], roomImages[10], roomImages[14]],
  },
  'king-room-with-balcony': {
    intro:
      'A 646 sq. ft. garden-facing room with a private balcony or terrace, a kitchenette, and a dining table for two.',
    note: 'The balcony is yours at first light; the kitchenette makes a longer stay feel unhurried.',
    images: [roomImages[15], roomImages[4], roomImages[9], roomImages[11], roomImages[16]],
  },
  'family-suite': {
    intro:
      'An expansive 1,292 sq. ft. suite with king and full bedding, a private lounge, and room for five to six guests.',
    note: 'A private lounge and dining area give the whole party somewhere to gather — or disappear into.',
    images: [roomImages[19], roomImages[3], roomImages[7], roomImages[12], roomImages[18]],
  },
}

const panelImages: Record<string, PropertyImage> = {
  'double-room': suiteDetails['double-room'].images[0],
  'king-room-with-balcony': suiteDetails['king-room-with-balcony'].images[0],
  'family-suite': suiteDetails['family-suite'].images[0],
}

const suitePanels: SuitePanel[] = rooms.map((room) => ({
  kind: 'suite',
  id: room.id,
  name: room.name,
  kicker: 'Signature stay',
  view: room.view,
  size: `${room.sizeSqft.toLocaleString()} sq. ft.`,
  guests: room.maxGuests,
  image: panelImages[room.id] ?? roomImages[0],
  cursorLabel: 'Inspect Suite',
  room,
}))

const gardenPanel: GardenPanel = {
  kind: 'garden',
  id: 'garden-outdoor-lounge',
  name: 'The Garden & Outdoor Fireplace Lounge',
  kicker: 'The garden room',
  view: 'Open-air · Starlit lawn',
  size: 'Open-air',
  guests: 'All guests',
  image: gardenAndAmenities[10],
  cursorLabel: 'Wander the garden',
}

const panels: Panel[] = [...suitePanels, gardenPanel]

const extraAmenities = [
  'Garden access',
  'Artisanal coffee house',
  '24-hour front desk',
]

export function RoomsShowcase() {
  const { lenis, scrollTo } = useSmoothScroll()
  const { openBooking } = useBooking()
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const cursorX = useRef<((value: number) => void) | null>(null)
  const cursorY = useRef<((value: number) => void) | null>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const drawerScrollRef = useRef<HTMLDivElement>(null)
  const drawerImageRef = useRef<HTMLImageElement>(null)
  const sourceImageRef = useRef<HTMLImageElement | null>(null)
  const openMorphRef = useRef<ImageMorph | null>(null)
  const closeMorphRef = useRef<ImageMorph | null>(null)
  const closingRef = useRef(false)
  const lastFocusedRef = useRef<HTMLElement | null>(null)

  const [activePanel, setActivePanel] = useState(0)
  const [cursorLabel, setCursorLabel] = useState<string | null>(null)
  const [selectedRoom, setSelectedRoom] = useState<RoomSpec | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeShot, setActiveShot] = useState(0)

  const selectedDetail = selectedRoom ? suiteDetails[selectedRoom.id] : null
  const selectedImages = selectedDetail?.images ?? []
  const selectedImage = selectedImages[activeShot] ?? selectedImages[0]
  const selectedRoomIndex = selectedRoom
    ? rooms.findIndex((room) => room.id === selectedRoom.id)
    : -1
  const selectedAmenities = selectedRoom
    ? [...selectedRoom.highlights, ...extraAmenities]
    : []

  const canUseMagneticCursor = () =>
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useGSAP(
    () => {
      if (!cursorRef.current) return

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const duration = reduced ? 0 : 0.34

      gsap.set(cursorRef.current, { xPercent: -50, yPercent: -50 })
      cursorX.current = gsap.quickTo(cursorRef.current, 'x', {
        duration,
        ease: 'power3.out',
      })
      cursorY.current = gsap.quickTo(cursorRef.current, 'y', {
        duration,
        ease: 'power3.out',
      })

      return () => {
        cursorX.current = null
        cursorY.current = null
      }
    },
    { scope: sectionRef },
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(
        '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          const section = sectionRef.current
          const track = trackRef.current
          if (!section || !track) return

          const distance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth)

          const tween = gsap.to(track, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80px',
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
              refreshPriority: -1,
              onUpdate: (self) => {
                const nextIndex = Math.min(
                  panels.length - 1,
                  Math.round(self.progress * (panels.length - 1)),
                )
                setActivePanel((current) =>
                  current === nextIndex ? current : nextIndex,
                )

                if (progressRef.current) {
                  progressRef.current.style.transform = `scaleX(${self.progress})`
                }
              },
            },
          })

          return () => {
            tween.scrollTrigger?.kill()
            tween.kill()
          }
        },
      )

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(trackRef.current, { x: 0 })
        if (progressRef.current) {
          progressRef.current.style.transform = 'scaleX(0)'
        }
      })

      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  const finishDrawerClose = useCallback((after?: () => void) => {
    setDrawerOpen(false)
    setCursorLabel(null)
    closingRef.current = false
    if (after) window.setTimeout(after, 80)
  }, [])

  const closeDrawer = useCallback(
    (options?: { after?: () => void; animate?: boolean }) => {
      if (!drawerOpen || closingRef.current) return

      closingRef.current = true
      openMorphRef.current?.cancel()
      openMorphRef.current = null

      const source = sourceImageRef.current
      const target = drawerImageRef.current

      if (options?.animate === false || !source || !target) {
        finishDrawerClose(options?.after)
        return
      }

      closeMorphRef.current = morphImage({
        from: target,
        to: source,
        duration: 0.9,
        onComplete: () => {
          closeMorphRef.current = null
          finishDrawerClose(options?.after)
        },
      })
    },
    [drawerOpen, finishDrawerClose],
  )

  const openSuite = (room: RoomSpec, trigger: HTMLButtonElement) => {
    closeMorphRef.current?.cancel()
    closeMorphRef.current = null
    closingRef.current = false
    sourceImageRef.current = trigger.querySelector('img')
    lastFocusedRef.current = trigger
    setSelectedRoom(room)
    setActiveShot(0)
    setDrawerOpen(true)
    setCursorLabel(null)
  }

  useLayoutEffect(() => {
    if (!drawerOpen) return

    const source = sourceImageRef.current
    const target = drawerImageRef.current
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
  }, [drawerOpen])

  useEffect(
    () => () => {
      openMorphRef.current?.cancel()
      closeMorphRef.current?.cancel()
    },
    [],
  )

  useEffect(() => {
    if (!drawerOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis?.stop()

    const focusTimer = window.setTimeout(() => {
      drawerScrollRef.current?.scrollTo(0, 0)
      closeRef.current?.focus()
    }, 60)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeDrawer()
        return
      }

      if (closingRef.current) return

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        setActiveShot((current) =>
          selectedImages.length === 0
            ? current
            : (current + 1) % selectedImages.length,
        )
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setActiveShot((current) =>
          selectedImages.length === 0
            ? current
            : (current - 1 + selectedImages.length) % selectedImages.length,
        )
        return
      }

      if (event.key !== 'Tab') return

      const focusable = drawerRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      )
      if (!focusable || focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      lenis?.start()
      window.setTimeout(() => lastFocusedRef.current?.focus(), 0)
    }
  }, [closeDrawer, drawerOpen, lenis, selectedImages.length])

  const moveCursor = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse' || !canUseMagneticCursor()) return
    if (!cursorX.current || !cursorY.current) return

    const rect = event.currentTarget.getBoundingClientRect()
    const offsetX =
      ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 16
    const offsetY =
      ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 12

    cursorX.current(event.clientX + offsetX)
    cursorY.current(event.clientY + offsetY)
  }

  const enterCursor = (
    event: ReactPointerEvent<HTMLButtonElement>,
    label: string,
  ) => {
    if (event.pointerType !== 'mouse' || !canUseMagneticCursor()) return
    setCursorLabel(label)
    moveCursor(event)
  }

  const leaveCursor = () => setCursorLabel(null)

  const stepShot = (direction: number) => {
    if (selectedImages.length === 0) return
    setActiveShot(
      (current) =>
        (current + direction + selectedImages.length) % selectedImages.length,
    )
  }

  return (
    <>
      <section
        id="stay"
        ref={sectionRef}
        className="rooms-showcase relative bg-banyan text-limestone lg:h-[calc(100svh-5rem)] lg:overflow-hidden"
      >
        <div className="flex flex-col pb-28 pt-16 lg:h-full lg:pb-[7.5rem] lg:pt-8">
          <div className="editorial-container flex flex-col justify-between gap-7 lg:flex-row lg:items-end lg:gap-10">
            <div className="max-w-2xl">
              <p className="micro-label text-terracotta">Rooms &amp; garden</p>
              <h2 className="rooms-heading mt-4 max-w-[14ch] text-display-2 text-limestone">
                Three rooms. One garden.
              </h2>
              <p className="rooms-intro mt-5 max-w-md text-sm leading-relaxed text-limestone/65">
                Choose a nature-facing double, a balcony king, or a family suite
                with room to spread out. At the end of the reel, the garden and
                outdoor fireplace lounge remain open to everyone.
              </p>
            </div>

            <div className="flex items-end justify-between gap-8 lg:min-w-52">
              <div className="lg:hidden">
                <p className="micro-label text-limestone/55">Swipe to explore</p>
                <p className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-limestone">
                  04 panels
                </p>
              </div>

              <div className="hidden items-end gap-5 lg:flex">
                <div className="text-right">
                  <span
                    aria-live="polite"
                    className="font-sans text-4xl font-medium leading-none tabular-nums text-limestone"
                  >
                    {String(activePanel + 1).padStart(2, '0')}
                  </span>
                  <span className="micro-label ml-1 tabular-nums text-limestone/45">/ 04</span>
                </div>
                <div className="w-28 pb-1">
                  <div className="h-px w-full bg-limestone/20">
                    <div
                      ref={progressRef}
                      className="h-px origin-left bg-terracotta"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </div>
                  <p className="micro-label mt-3 text-limestone/45">
                    Scroll to explore
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rooms-track-viewport mt-8 min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto lg:mt-6 lg:snap-none lg:overflow-hidden">
            <div
              ref={trackRef}
              className="flex w-max gap-4 px-[var(--spacing-gutter)] lg:h-full lg:gap-6"
            >
              {panels.map((panel, index) => {
                const room = panel.kind === 'suite' ? panel.room : null
                const number = String(index + 1).padStart(2, '0')

                return (
                  <button
                    key={panel.id}
                    type="button"
                    aria-label={
                      room
                        ? `Inspect ${panel.name}`
                        : 'Explore the garden and outdoor fireplace lounge'
                    }
                    onClick={(event) => {
                      if (room) {
                        openSuite(room, event.currentTarget)
                      } else {
                        setCursorLabel(null)
                        scrollTo('#amenities')
                      }
                    }}
                    onPointerEnter={(event) =>
                      enterCursor(event, panel.cursorLabel)
                    }
                    onPointerMove={moveCursor}
                    onPointerLeave={leaveCursor}
                    className="group relative flex h-[68svh] max-h-[40rem] w-[82vw] max-w-[26rem] shrink-0 snap-start flex-col text-left lg:h-full lg:max-h-none lg:w-[56vw] lg:max-w-[50rem] lg:cursor-none"
                  >
                    <span className="relative block min-h-0 flex-1 overflow-hidden border border-limestone/15 transition-colors duration-500 group-hover:border-limestone/40">
                      <img
                        src={panel.image.src}
                        alt={panel.image.alt}
                        className="h-full w-full object-cover transition-transform duration-[1.4s] ease-serenity group-hover:scale-[1.035]"
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-t from-banyan/85 via-banyan/8 to-transparent"
                      />
                      <span className="absolute inset-x-0 top-0 flex items-start justify-between gap-6 p-5 sm:p-6">
                        <span className="micro-label tabular-nums text-limestone/75">
                          {number} / {panel.kicker}
                        </span>
                        <span className="micro-label text-right text-limestone/55">
                          {panel.view}
                        </span>
                      </span>
                      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 sm:p-6">
                        <span className="min-w-0">
                          <span className="micro-label text-limestone/60">
                            {room ? room.view : 'The outdoor room'}
                          </span>
                          <span className="mt-2 block max-w-[19ch] font-display text-[clamp(1.55rem,3vw,3rem)] leading-[0.95] tracking-[-0.02em] text-limestone">
                            {panel.name}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={20}
                          strokeWidth={1.25}
                          aria-hidden="true"
                          className="mb-1 shrink-0 text-limestone/60 transition-all duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-limestone"
                        />
                      </span>
                    </span>

                    <span className="mt-4 flex min-h-10 items-start justify-between gap-6 border-t border-limestone/15 pt-4">
                      <span className="flex flex-wrap gap-x-7 gap-y-2">
                        <span className="block">
                          <span className="micro-label block text-limestone/45">
                            Size
                          </span>
                          <span className="mt-1 block text-sm tabular-nums text-limestone/85">
                            {panel.size}
                          </span>
                        </span>
                        <span className="block">
                          <span className="micro-label block text-limestone/45">
                            Guests
                          </span>
                          <span className="mt-1 block text-sm tabular-nums text-limestone/85">
                            {panel.guests}
                          </span>
                        </span>
                      </span>
                      <span className="micro-label shrink-0 pt-1 text-limestone/45">
                        {room ? 'Inspect suite' : 'Visit'}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <div
        ref={cursorRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[70] hidden items-center gap-3 border border-banyan/15 bg-limestone px-4 py-3 text-banyan transition-opacity duration-300 ease-serenity [will-change:transform] lg:flex ${
          cursorLabel ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="micro-label">{cursorLabel}</span>
        <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
      </div>

      <div
        aria-hidden={!drawerOpen}
        inert={!drawerOpen}
        className={`fixed inset-0 z-[120] transition-[opacity,visibility] duration-500 ease-serenity ${
          drawerOpen
            ? 'visible pointer-events-auto opacity-100'
            : 'invisible pointer-events-none opacity-0'
        }`}
      >
        <div
          onClick={() => closeDrawer()}
          aria-hidden="true"
          className="absolute inset-0 bg-banyan/55"
        />

        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="suite-drawer-title"
          className="absolute inset-y-0 right-0 flex h-full w-full max-w-[34rem] flex-col border-l border-hairline bg-limestone"
        >
          {selectedRoom && selectedImage ? (
            <>
              <div className="hairline-b flex items-center justify-between gap-4 px-5 py-4 sm:px-7">
                <div>
                  <p className="micro-label tabular-nums text-terracotta-ink">
                    Suite {String(selectedRoomIndex + 1).padStart(2, '0')} ·{' '}
                    {selectedRoom.view}
                  </p>
                  <p className="mt-1.5 font-display text-xl leading-none text-banyan">
                    Nature Nest In
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => closeDrawer()}
                  aria-label="Close suite details"
                  className="hairline inline-flex h-10 w-10 items-center justify-center text-banyan transition-colors duration-500 hover:border-banyan hover:text-terracotta-ink"
                >
                  <X size={17} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>

              <div ref={drawerScrollRef} className="min-h-0 flex-1 overflow-y-auto">
                <div className="relative h-56 overflow-hidden bg-travertine">
                  <img
                    ref={drawerImageRef}
                    key={selectedImage.src}
                    src={selectedImage.src}
                    alt={selectedImage.alt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-banyan/65 via-banyan/5 to-transparent"
                  />

                  <button
                    type="button"
                    onClick={() => stepShot(-1)}
                    aria-label="Previous photograph"
                    className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-limestone/30 bg-banyan/45 text-limestone transition-colors hover:border-limestone hover:text-terracotta"
                  >
                    <ChevronLeft size={17} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepShot(1)}
                    aria-label="Next photograph"
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-limestone/30 bg-banyan/45 text-limestone transition-colors hover:border-limestone hover:text-terracotta"
                  >
                    <ChevronRight size={17} strokeWidth={1.5} aria-hidden="true" />
                  </button>

                  <p className="micro-label absolute bottom-4 right-4 tabular-nums text-limestone/70">
                    {String(activeShot + 1).padStart(2, '0')} /{' '}
                    {String(selectedImages.length).padStart(2, '0')}
                  </p>
                </div>

                <div className="flex gap-2 overflow-x-auto px-5 py-3 sm:px-7">
                  {selectedImages.map((image, index) => (
                    <button
                      key={`${image.src}-${index}`}
                      type="button"
                      onClick={() => setActiveShot(index)}
                      aria-label={`Show photograph ${index + 1}`}
                      aria-current={index === activeShot ? 'true' : undefined}
                      className={`h-12 w-16 shrink-0 overflow-hidden border transition-opacity duration-300 ${
                        index === activeShot
                          ? 'border-banyan opacity-100'
                          : 'border-hairline opacity-55 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={image.src}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ))}
                </div>

                <div className="px-5 pb-8 pt-3 sm:px-7">
                  <p className="micro-label text-terracotta-ink">The stay</p>
                  <h2
                    id="suite-drawer-title"
                    className="mt-3 text-display-3 text-banyan"
                  >
                    {selectedRoom.name}
                  </h2>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-lichen">
                    {selectedDetail?.intro}
                  </p>

                  <dl className="mt-7 grid grid-cols-2 border-t border-hairline">
                    <div className="border-b border-hairline py-4 pr-5">
                      <dt className="micro-label text-lichen">Size</dt>
                      <dd className="mt-2 font-sans text-xl font-medium leading-none tabular-nums text-banyan">
                        {selectedRoom.sizeSqft.toLocaleString()} sq. ft.
                      </dd>
                      <dd className="mt-1 text-[0.68rem] tabular-nums text-lichen">
                        {selectedRoom.sizeSqm} m²
                      </dd>
                    </div>
                    <div className="border-b border-hairline py-4 pl-5">
                      <dt className="micro-label text-lichen">Guests</dt>
                      <dd className="mt-2 font-sans text-xl font-medium leading-none tabular-nums text-banyan">
                        {selectedRoom.maxGuests}
                      </dd>
                    </div>
                    <div className="col-span-2 border-b border-hairline py-4">
                      <dt className="micro-label text-lichen">View</dt>
                      <dd className="mt-2 font-display text-2xl leading-none text-banyan">
                        {selectedRoom.view}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7">
                    <p className="micro-label text-terracotta-ink">
                      Balcony &amp; amenities
                    </p>
                    <ul className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2">
                      {selectedAmenities.map((amenity) => (
                        <li
                          key={amenity}
                          className="flex items-start gap-2.5 text-sm text-lichen"
                        >
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-terracotta" />
                          {amenity}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-7 border-t border-hairline pt-5 text-sm leading-relaxed text-lichen">
                    {selectedDetail?.note}
                  </p>
                </div>
              </div>

              <div className="hairline-t px-5 py-4 sm:px-7">
                <button
                  type="button"
                  onClick={() => {
                    const trigger = lastFocusedRef.current
                    const roomId = selectedRoom.id
                    closeDrawer({
                      after: () => {
                        openBooking({
                          selection: { roomId },
                          trigger,
                        })
                      },
                    })
                  }}
                  className="group flex w-full items-center justify-between gap-6 bg-banyan px-5 py-4 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 ease-serenity hover:bg-terracotta-ink"
                >
                  Begin reservation
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </button>
                <p className="mt-3 text-center text-[0.68rem] text-lichen/80">
                  Direct concierge · 12:00 PM check-in
                </p>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </>
  )
}
