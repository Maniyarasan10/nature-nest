import { useCallback, useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { balconyImages, doubleRoomImages, familySuiteImages, kingRoomImages } from '../data/propertyImages'
import type { PropertyImage } from '../data/propertyImages'
import { rooms } from '../data/propertyData'
import type { RoomSpec } from '../data/propertyData'
import { useBooking } from './booking-context'
import { useSmoothScroll } from './smooth-scroll-context'

gsap.registerPlugin(ScrollTrigger, Flip)

type Suite = {
  index: string
  room: RoomSpec
  label: string
  images: PropertyImage[]
}

const pick = (arr: PropertyImage[]) => (arr.length ? arr : doubleRoomImages)

const suites: Suite[] = [
  {
    index: '01 / 03',
    room: rooms.find((r) => r.id === 'double-room') ?? rooms[0],
    label: '2 Guests',
    images: pick(doubleRoomImages),
  },
  {
    index: '02 / 03',
    room: rooms.find((r) => r.id === 'king-room-with-balcony') ?? rooms[1],
    label: '3 Guests',
    images: pick(kingRoomImages.length ? [...kingRoomImages, ...balconyImages] : balconyImages),
  },
  {
    index: '03 / 03',
    room: rooms.find((r) => r.id === 'family-suite') ?? rooms[2],
    label: '4+ Guests',
    images: pick(familySuiteImages),
  },
]

export function RoomsShowcase() {
  const scope = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const mobileTrackRef = useRef<HTMLDivElement>(null)
  const mobileProgressRef = useRef<HTMLDivElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const { lenis } = useSmoothScroll()
  const { openBooking } = useBooking()

  const [active, setActive] = useState(0)
  const [drawer, setDrawer] = useState<Suite | null>(null)
  const [drawerImg, setDrawerImg] = useState(0)
  const [mobileIndex, setMobileIndex] = useState(0)

  const activeSuite = suites[active]

  // Desktop pinned stage
  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const section = pinRef.current
      const track = trackRef.current
      const progress = progressRef.current
      if (!section || !track) return

      const panels = gsap.utils.toArray<HTMLElement>(track.querySelectorAll('[data-suite-panel]'))
      const images = gsap.utils.toArray<HTMLElement>(track.querySelectorAll('[data-suite-image]'))
      const total = panels.length
      if (total < 2) return

      gsap.set(panels, { autoAlpha: 0 })
      gsap.set(panels[0], { autoAlpha: 1 })
      gsap.set(images, { clipPath: 'inset(0 0 0 0)', scale: 1 })
      images.slice(1).forEach((img) => gsap.set(img, { clipPath: 'inset(100% 0 0 0)', scale: 1.04 }))

      const tl = gsap.timeline({
        defaults: { ease: 'power3.inOut' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${window.innerHeight * (total - 0.2)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(total - 1, Math.round(self.progress * (total - 1)))
            setActive((prev) => (prev === idx ? prev : idx))
            if (progress) gsap.set(progress, { scaleX: total === 1 ? 1 : self.progress })
          },
        },
      })

      panels.forEach((panel, i) => {
        if (i === 0) return
        const prev = panels[i - 1]
        const img = images[i]
        const prevImg = images[i - 1]
        const pos = i - 1
        tl.to(prev, { autoAlpha: 0, y: -24, duration: 0.35 }, pos)
          .fromTo(panel, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35 }, pos + 0.1)
        if (img) tl.fromTo(img, { clipPath: 'inset(100% 0 0 0)', scale: 1.04 }, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 0.6, ease: 'power3.out' }, pos)
        if (prevImg) tl.to(prevImg, { scale: 1.03, duration: 0.6, ease: 'none' }, pos)
      })
    })

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: reduce)', () => {
      const panels = gsap.utils.toArray<HTMLElement>('[data-suite-panel]')
      panels.forEach((p, i) => gsap.set(p, { autoAlpha: i === 0 ? 1 : 0 }))
    })

    return () => mm.revert()
  }, { scope })

  // Mobile progress tracking
  useEffect(() => {
    const el = mobileTrackRef.current
    if (!el) return
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth
      const p = max > 0 ? el.scrollLeft / max : 0
      if (mobileProgressRef.current) mobileProgressRef.current.style.transform = `scaleX(${0.2 + p * 0.8})`
      const idx = Math.round(p * (suites.length - 1))
      setMobileIndex(Math.min(suites.length - 1, Math.max(0, idx)))
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  // Drawer open/close (Flip)
  const flipStateRef = useRef<Flip.FlipState | null>(null)

  const openDrawer = useCallback((suite: Suite, origin: HTMLElement) => {
    const img = origin.querySelector('img')
    flipStateRef.current = img ? Flip.getState(img) : null
    setDrawerImg(0)
    setDrawer(suite)
  }, [])

  useGSAP(() => {
    const panel = drawerRef.current
    if (!drawer || !panel) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'power3.out' })
      gsap.fromTo('[data-drawer-sheet]', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', delay: 0.04 })
      const target = panel.querySelector<HTMLElement>('[data-drawer-hero]')
      if (flipStateRef.current && target) {
        Flip.from(flipStateRef.current, { targets: target, duration: 0.9, ease: 'expo.out', absolute: true, simple: true })
      }
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(panel, { autoAlpha: 1 })
      gsap.set('[data-drawer-sheet]', { autoAlpha: 1, y: 0 })
    })
    return () => mm.revert()
  }, { scope, dependencies: [drawer] })

  const closeDrawer = useCallback(() => {
    const panel = drawerRef.current
    if (!panel) { setDrawer(null); return }
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to('[data-drawer-sheet]', { y: 30, autoAlpha: 0, duration: 0.45, ease: 'power3.inOut' })
      gsap.to(panel, { autoAlpha: 0, duration: 0.45, ease: 'power3.inOut', onComplete: () => setDrawer(null) })
    })
    mm.add('(prefers-reduced-motion: reduce)', () => { setDrawer(null) })
  }, [])

  useEffect(() => {
    if (!drawer) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDrawer() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; lenis?.start(); window.removeEventListener('keydown', onKey) }
  }, [drawer, lenis, closeDrawer])

  const reserve = (suite: Suite) => {
    closeDrawer()
    openBooking({ selection: { roomId: suite.room.id } })
  }

  return (
    <section ref={scope} id="suites" className="bg-limestone" aria-labelledby="rooms-heading">
      {/* Desktop pinned editorial stage */}
      <div ref={pinRef} className="hidden lg:block">
        <div ref={trackRef} className="relative min-h-svh">
          <div className="editorial-container grid min-h-svh grid-cols-12 gap-8 py-24">
            <div className="col-span-4 flex flex-col justify-center">
              <p className="micro-label text-terracotta-ink">The suites</p>
              <h2 id="rooms-heading" data-reveal className="mt-6 max-w-[8ch] text-display-2 text-banyan">
                Three ways to settle in.
              </h2>
              <div className="relative mt-12 min-h-[18rem]">
                {suites.map((s, i) => (
                  <div
                    key={s.room.id}
                    data-suite-panel
                    className={`absolute inset-x-0 top-0 ${i === active ? '' : 'pointer-events-none'}`}
                    aria-hidden={i !== active}
                  >
                    <p className="micro-label tabular-nums text-lichen">{s.index}</p>
                    <h3 className="mt-4 font-display text-[clamp(2rem,3.2vw,3.5rem)] leading-[0.98] tracking-[-0.025em] text-banyan">
                      {s.room.name}
                    </h3>
                    <p className="mt-3 font-sans text-[0.82rem] tracking-[0.04em] text-lichen">
                      {s.label} · {s.room.sizeSqft.toLocaleString()} sq. ft. · {s.room.view}
                    </p>
                    <ul className="mt-6 space-y-2 border-t border-hairline pt-5">
                      {s.room.highlights.slice(0, 4).map((h) => (
                        <li key={h} className="flex items-center gap-3 font-sans text-[0.78rem] text-lichen">
                          <span className="h-px w-3 bg-terracotta/60" aria-hidden="true" />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      data-cursor="suite"
                      onClick={(e) => openDrawer(s, e.currentTarget)}
                      className="group mt-8 inline-flex items-center gap-3 border-b border-banyan/30 pb-2 font-sans text-[0.7rem] font-medium uppercase tracking-[0.18em] text-banyan transition-colors duration-300 hover:border-terracotta hover:text-terracotta"
                    >
                      View this suite
                      <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-10">
                <div className="flex items-center justify-between gap-4">
                  <span className="micro-label tabular-nums text-lichen">{activeSuite.index}</span>
                  <span className="micro-label text-lichen/60">Scroll</span>
                </div>
                <div className="mt-3 h-px bg-banyan/10">
                  <div ref={progressRef} className="h-px origin-left bg-terracotta" style={{ transform: 'scaleX(0)' }} />
                </div>
              </div>
            </div>

            <div className="relative col-span-7 col-start-6">
              <div className="relative h-[78svh] overflow-hidden border border-hairline bg-travertine">
                {suites.map((s, i) => (
                  <div
                    key={s.room.id}
                    data-suite-image
                    className="absolute inset-0"
                    style={{ zIndex: i === active ? 2 : 1 }}
                    aria-hidden={i !== active}
                  >
                    <img
                      src={s.images[0]?.src}
                      alt={s.images[0]?.alt ?? s.room.name}
                      className="h-full w-full object-cover"
                      loading={i === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  </div>
                ))}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-banyan/45 to-transparent p-6 pt-24">
                  <p className="micro-label text-limestone/80">{activeSuite.room.view}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile tactile snap carousel */}
      <div className="py-section lg:hidden">
        <div className="editorial-container">
          <p className="micro-label text-terracotta-ink">The suites</p>
          <h2 className="mt-6 max-w-[9ch] text-display-2 text-banyan">Three ways to settle in.</h2>
        </div>
        <div ref={mobileTrackRef} className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {suites.map((s) => (
            <article key={s.room.id} className="min-w-[84vw] snap-center sm:min-w-[70vw]">
              <button type="button" className="block w-full text-left" onClick={(e) => openDrawer(s, e.currentTarget)} data-cursor="suite">
                <figure className="overflow-hidden border border-hairline bg-travertine">
                  <img src={s.images[0]?.src} alt={s.images[0]?.alt ?? s.room.name} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
                </figure>
              </button>
              <div className="mt-4 border-t border-hairline pt-4">
                <p className="micro-label tabular-nums text-lichen">{s.index}</p>
                <h3 className="mt-2 font-display text-[2rem] leading-[1] tracking-[-0.02em] text-banyan">{s.room.name}</h3>
                <p className="mt-2 font-sans text-[0.78rem] tabular-nums tracking-[0.02em] text-lichen">{s.label} · {s.room.sizeSqft.toLocaleString()} sq. ft.</p>
                <button type="button" onClick={(e) => openDrawer(s, e.currentTarget)} className="mt-4 inline-flex items-center gap-2 font-sans text-[0.68rem] font-medium uppercase tracking-[0.16em] text-terracotta-ink">
                  View suite <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
        <div className="editorial-container mt-8">
          <div className="flex items-center justify-between">
            <span className="micro-label tabular-nums text-lichen">{suites[mobileIndex]?.index}</span>
            <span className="micro-label text-lichen/60">Swipe</span>
          </div>
          <div className="mt-3 h-px bg-banyan/10">
            <div ref={mobileProgressRef} className="h-px origin-left bg-terracotta" style={{ transform: 'scaleX(0.2)' }} />
          </div>
        </div>
      </div>

      {/* Suite Drawer (Flip shared element) */}
      {drawer && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label={drawer.room.name}
          className="fixed inset-0 z-[120] bg-banyan/50 md:backdrop-blur-[2px]"
          onMouseDown={(e) => { if (e.target === e.currentTarget) closeDrawer() }}
        >
          <div data-drawer-sheet className="absolute inset-y-0 right-0 w-full overflow-y-auto bg-limestone md:w-[min(92vw,72rem)] md:border-l md:border-hairline">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-hairline bg-limestone/95 px-6 py-4 md:px-10 md:backdrop-blur-md">
              <p className="micro-label tabular-nums text-lichen">{drawer.index} <span className="mx-2 text-banyan/20">/</span> <span className="text-banyan">{drawer.room.name}</span></p>
              <button type="button" onClick={closeDrawer} className="inline-flex items-center gap-2 font-sans text-[0.68rem] font-medium uppercase tracking-[0.16em] text-lichen transition-colors hover:text-banyan">
                Close <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-0 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <figure className="relative overflow-hidden bg-travertine">
                  <img
                    data-drawer-hero
                    src={drawer.images[drawerImg]?.src}
                    alt={drawer.images[drawerImg]?.alt ?? drawer.room.name}
                    className="aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-auto lg:min-h-[72svh]"
                    decoding="async"
                  />
                  {drawer.images.length > 1 && (
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-gradient-to-t from-banyan/60 to-transparent p-5 pt-16">
                      <button type="button" onClick={() => setDrawerImg((v) => (v - 1 + drawer.images.length) % drawer.images.length)} className="inline-flex h-10 w-10 items-center justify-center border border-limestone/35 text-limestone transition-colors hover:bg-limestone hover:text-banyan" aria-label="Previous photo">
                        <ChevronLeft size={16} strokeWidth={1.5} />
                      </button>
                      <span className="font-sans text-[0.68rem] tabular-nums tracking-[0.14em] text-limestone/85">{String(drawerImg + 1).padStart(2, '0')} / {String(drawer.images.length).padStart(2, '0')}</span>
                      <button type="button" onClick={() => setDrawerImg((v) => (v + 1) % drawer.images.length)} className="inline-flex h-10 w-10 items-center justify-center border border-limestone/35 text-limestone transition-colors hover:bg-limestone hover:text-banyan" aria-label="Next photo">
                        <ChevronRight size={16} strokeWidth={1.5} />
                      </button>
                    </div>
                  )}
                </figure>
                {drawer.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto border-t border-hairline p-3 [scrollbar-width:none]">
                    {drawer.images.map((img, i) => (
                      <button key={img.src} type="button" onClick={() => setDrawerImg(i)} className={`h-16 w-20 shrink-0 overflow-hidden border transition-opacity duration-300 ${i === drawerImg ? 'border-banyan opacity-100' : 'border-transparent opacity-50 hover:opacity-80'}`} aria-label={`Show photo ${i + 1}`}>
                        <img src={img.src} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-center px-6 py-10 md:px-10 lg:col-span-5 lg:py-14">
                <p className="micro-label text-terracotta-ink">{drawer.label}</p>
                <h3 className="mt-5 font-display text-[clamp(2.2rem,4vw,3.8rem)] leading-[0.95] tracking-[-0.025em] text-banyan">{drawer.room.name}</h3>
                <p className="mt-6 max-w-[28rem] text-lichen">
                  A considered {drawer.room.sizeSqft.toLocaleString()} sq. ft. stay with {drawer.room.view.toLowerCase()}, designed for unhurried days near the garden town.
                </p>

                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-hairline py-6">
                  <div><dt className="micro-label text-lichen">Size</dt><dd className="mt-2 font-sans text-[0.95rem] tabular-nums text-banyan">{drawer.room.sizeSqft.toLocaleString()} sq. ft. <span className="text-lichen">/ {drawer.room.sizeSqm} m²</span></dd></div>
                  <div><dt className="micro-label text-lichen">Capacity</dt><dd className="mt-2 font-sans text-[0.95rem] text-banyan">{drawer.room.maxGuests}</dd></div>
                  <div><dt className="micro-label text-lichen">View</dt><dd className="mt-2 font-sans text-[0.95rem] text-banyan">{drawer.room.view}</dd></div>
                  <div><dt className="micro-label text-lichen">Check-in / out</dt><dd className="mt-2 font-sans text-[0.95rem] tabular-nums text-banyan">12:00 PM / 11:00 AM</dd></div>
                </dl>

                <ul className="mt-6 space-y-3">
                  {drawer.room.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-3 font-sans text-[0.82rem] text-lichen">
                      <span className="h-px w-3 bg-terracotta/70" aria-hidden="true" />{h}
                    </li>
                  ))}
                </ul>

                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <button type="button" onClick={() => reserve(drawer)} className="inline-flex items-center justify-center bg-banyan px-7 py-4 font-sans text-[0.7rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-300 hover:bg-terracotta">
                    Reserve This Suite
                  </button>
                  <span className="font-sans text-[0.72rem] tracking-[0.02em] text-lichen">Direct enquiry · no payment here</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}






