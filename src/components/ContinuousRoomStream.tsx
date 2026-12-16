import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { balconyImages, doubleRoomImages, familySuiteImages, kingRoomImages } from '../data/propertyImages'
import type { PropertyImage } from '../data/propertyImages'
import { rooms } from '../data/propertyData'
import type { RoomSpec } from '../data/propertyData'
import { useBooking } from './booking-context'
import { useSmoothScroll } from './smooth-scroll-context'

type CategoryId = 'all' | 'double' | 'king' | 'family' | 'balcony'

type Category = { id: CategoryId; label: string; note: string }
type StreamItem = {
  key: string
  image: PropertyImage
  room: RoomSpec
  roomId: string
  categoryLabel: string
  capacity: string
  area: string
}

const categories: Category[] = [
  { id: 'all', label: 'All Suites', note: 'The full house' },
  { id: 'double', label: 'Double Room · 2 Guests', note: '646 sq. ft.' },
  { id: 'king', label: 'King + Balcony · 3 Guests', note: '646 sq. ft.' },
  { id: 'family', label: 'Family Suite · 4+ Guests', note: '1,292 sq. ft.' },
  { id: 'balcony', label: 'Balcony Views', note: 'Open air' },
]

const byId = (id: string) => rooms.find((r) => r.id === id) ?? rooms[0]
const roomDouble = byId('double-room')
const roomKing = byId('king-room-with-balcony')
const roomFamily = byId('family-suite')

function toItems(id: CategoryId): StreamItem[] {
  const mk = (image: PropertyImage, room: RoomSpec, categoryLabel: string, i: number): StreamItem => ({
    key: `${id}-${room.id}-${i}-${image.src}`,
    image,
    room,
    roomId: room.id,
    categoryLabel,
    capacity: room.maxGuests.replace('Max ', ''),
    area: `${room.sizeSqft.toLocaleString()} sq. ft.`,
  })
  switch (id) {
    case 'double':
      return doubleRoomImages.map((img, i) => mk(img, roomDouble, 'Double Room', i))
    case 'king':
      return [...kingRoomImages, ...balconyImages].map((img, i) => mk(img, roomKing, 'King Room with Balcony', i))
    case 'family':
      return familySuiteImages.map((img, i) => mk(img, roomFamily, 'Family Suite', i))
    case 'balcony':
      return balconyImages.map((img, i) => mk(img, roomKing, 'Balcony View', i))
    case 'all':
    default: {
      const pools: StreamItem[][] = [
        doubleRoomImages.map((img, i) => mk(img, roomDouble, 'Double Room', i)),
        kingRoomImages.map((img, i) => mk(img, roomKing, 'King Room with Balcony', i)),
        familySuiteImages.map((img, i) => mk(img, roomFamily, 'Family Suite', i)),
        balconyImages.map((img, i) => mk(img, roomKing, 'Balcony View', i + 100)),
      ]
      const out: StreamItem[] = []
      let added = true
      let idx = 0
      while (added) {
        added = false
        for (const pool of pools) {
          const item = pool[idx]
          if (!item) continue
          const last = out[out.length - 1]
          if (last && last.image.src === item.image.src) continue
          out.push({ ...item, key: `all-${out.length}-${item.image.src}` })
          added = true
        }
        idx += 1
      }
      return out
    }
  }
}

type RatioMap = Record<string, number>
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

export function ContinuousRoomStream() {
  const scope = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)
  const offsetRef = useRef(0)
  const velocityRef = useRef(28)
  const draggingRef = useRef(false)
  const dragLastXRef = useRef(0)
  const hoverRef = useRef(false)
  const halfWidthRef = useRef(0)
  const userNudgeRef = useRef(0)

  const { openBooking } = useBooking()
  const { lenis } = useSmoothScroll()

  const [activeCat, setActiveCat] = useState<CategoryId>('all')
  const [ratios, setRatios] = useState<RatioMap>({})
  const [announce, setAnnounce] = useState('All Suites')

  const items = useMemo(() => toItems(activeCat), [activeCat])
  // Duplicate for seamless loop.
  const loopItems = useMemo(
    () => [...items, ...items.map((it, i) => ({ ...it, key: `${it.key}-dup-${i}` }))],
    [items],
  )

  const onImageLoad = useCallback((src: string, img: HTMLImageElement) => {
    const w = img.naturalWidth || 4
    const h = img.naturalHeight || 3
    const r = clamp(w / h, 0.68, 1.85) // natural ratio preserved => no crop
    setRatios((prev) => (prev[src] === r ? prev : { ...prev, [src]: r }))
  }, [])

  // Smooth category transition without resetting layout rhythm.
  const changeCategory = useCallback((next: CategoryId) => {
    if (next === activeCat) return
    const track = trackRef.current
    const label = categories.find((c) => c.id === next)?.label ?? 'Suites'
    const swap = () => {
      setActiveCat(next)
      setAnnounce(label)
      requestAnimationFrame(() => {
        const half = halfWidthRef.current
        if (half > 0) offsetRef.current = ((offsetRef.current % half) - half) % half
        if (track) gsap.fromTo(track, { autoAlpha: 0.55 }, { autoAlpha: 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto' })
      })
    }
    if (track && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to(track, { autoAlpha: 0.35, duration: 0.28, ease: 'power2.out', overwrite: 'auto', onComplete: swap })
    } else {
      swap()
    }
  }, [activeCat])

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current
      if (!track) return
      halfWidthRef.current = track.scrollWidth / 2
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (trackRef.current) ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [loopItems, ratios])

  useGSAP(() => {
    const mm = gsap.matchMedia()
    const setup = (drift: number, canHover: boolean) => {
      const track = trackRef.current
      const setX = track ? gsap.quickTo(track, 'x', { duration: 0.55, ease: 'power3' }) : null
      const setSkew = track ? gsap.quickTo(track, 'skewX', { duration: 0.8, ease: 'power3' }) : null
      const tick = (time: number) => {
        const last = lastTimeRef.current ?? time
        const dt = Math.min(0.05, (time - last) / 1000)
        lastTimeRef.current = time
        const hoverSlow = canHover && hoverRef.current
        const target = draggingRef.current ? 0 : (hoverSlow ? drift * 0.12 : drift) + userNudgeRef.current
        velocityRef.current += (target - velocityRef.current) * Math.min(1, dt * 3.5)
        userNudgeRef.current *= Math.max(0, 1 - dt * 2.2)
        if (!draggingRef.current) offsetRef.current -= velocityRef.current * dt
        const half = halfWidthRef.current
        if (half > 0) {
          if (offsetRef.current <= -half) offsetRef.current += half
          if (offsetRef.current > 0) offsetRef.current -= half
        }
        if (setX) setX(offsetRef.current)
        else if (track) track.style.transform = `translate3d(${offsetRef.current}px,0,0)`
        if (setSkew) setSkew(clamp(velocityRef.current * -0.015, -1.1, 1.1))
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
        rafRef.current = null
        lastTimeRef.current = null
        if (track) gsap.set(track, { skewX: 0, clearProps: 'opacity' })
      }
    }
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => setup(28, true))
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: coarse)', () => setup(20, false))
    mm.add('(prefers-reduced-motion: reduce)', () => { velocityRef.current = 0; userNudgeRef.current = 0; return setup(0, false) })
    return () => mm.revert()
  }, { scope, dependencies: [activeCat] })

  useEffect(() => {
    if (!lenis) return
    const onScroll = (e: { direction: number; velocity: number }) => {
      // smooth velocity response to Lenis scroll
      const nudge = clamp(e.velocity * 0.06, -60, 60) * (e.direction >= 0 ? 1 : -1)
      userNudgeRef.current = clamp(userNudgeRef.current + nudge, -90, 90)
    }
    lenis.on('scroll', onScroll)
    return () => { lenis.off('scroll', onScroll) }
  }, [lenis])

  const jump = useCallback((dir: -1 | 1) => {
    const viewport = viewportRef.current
    const amount = viewport ? Math.min(viewport.clientWidth * 0.72, 560) : 420
    userNudgeRef.current = 0
    gsap.to(offsetRef, { current: offsetRef.current - dir * amount, duration: 0.9, ease: 'power3.out', overwrite: true })
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button,a,input,select,textarea')) return
      draggingRef.current = true
      dragLastXRef.current = e.clientX
      viewport.setPointerCapture(e.pointerId)
      viewport.style.cursor = 'grabbing'
    }
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return
      const dx = e.clientX - dragLastXRef.current
      dragLastXRef.current = e.clientX
      offsetRef.current += dx
      userNudgeRef.current = clamp(dx * 2, -90, 90)
    }
    const onUp = (e: PointerEvent) => {
      if (!draggingRef.current) return
      draggingRef.current = false
      viewport.style.cursor = ''
      try { viewport.releasePointerCapture(e.pointerId) } catch { /* noop */ }
    }
    viewport.addEventListener('pointerdown', onDown)
    viewport.addEventListener('pointermove', onMove)
    viewport.addEventListener('pointerup', onUp)
    viewport.addEventListener('pointercancel', onUp)
    return () => {
      viewport.removeEventListener('pointerdown', onDown)
      viewport.removeEventListener('pointermove', onMove)
      viewport.removeEventListener('pointerup', onUp)
      viewport.removeEventListener('pointercancel', onUp)
    }
  }, [])

  const onEnter = () => { hoverRef.current = true }
  const onLeave = () => { hoverRef.current = false; draggingRef.current = false }
  const inspect = (item: StreamItem) => { openBooking({ selection: { roomId: item.roomId } }) }

  return (
    <section ref={scope} id="suites" className="bg-limestone py-section" aria-labelledby="room-stream-heading">
      <div className="editorial-container">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
            <p className="micro-label text-terracotta-ink">The suites</p>
            <div className="mt-6 h-px w-10 bg-terracotta/50" aria-hidden="true" />
            <h2 id="room-stream-heading" className="mt-6 max-w-[12ch] text-display-2 text-banyan">
              Three rooms, one unhurried rhythm.
            </h2>
          </div>
          <p className="max-w-[29rem] font-body text-[1rem] leading-[1.8] text-lichen lg:pb-2">
            Browse the stays as a continuous visual walk. Each frame keeps its natural proportions.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2 sm:mt-10 sm:gap-2.5" role="radiogroup" aria-label="Room category">
          {categories.map((cat) => {
            const selected = cat.id === activeCat
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => changeCategory(cat.id)}
                className={`rounded-full border px-3 py-2 font-sans text-[0.58rem] font-medium uppercase tracking-[0.08em] transition-all duration-300 sm:px-5 sm:py-2.5 sm:text-[0.64rem] sm:tracking-[0.14em] ${
                  selected
                    ? 'border-banyan/80 bg-banyan text-limestone shadow-[0_6px_18px_rgba(27,36,30,0.05)]'
                    : 'border-banyan/[0.07] bg-travertine/35 text-lichen hover:border-banyan/20 hover:bg-travertine/70 hover:text-banyan'
                }`}
              >
                <span className="block whitespace-nowrap">{cat.label}</span>
              </button>
            )
          })}
        </div>
        <p className="sr-only" aria-live="polite">{announce}</p>
      </div>

      <div className="mt-10 border-y border-hairline bg-travertine/35">
        <div className="editorial-container flex items-center justify-between gap-4 py-4 md:py-5">
          <p className="micro-label text-lichen">
            <span className="tabular-nums text-terracotta-ink">{String(items.length).padStart(2, '0')}</span>
            <span className="mx-3 text-banyan/20" aria-hidden="true">/</span>
            {categories.find((c) => c.id === activeCat)?.note}
          </p>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous frames" onClick={() => jump(-1)} className="inline-flex h-10 w-10 items-center justify-center border border-hairline bg-limestone text-banyan transition-[background-color,border-color,color,transform] duration-300 hover:border-banyan hover:bg-banyan hover:text-limestone active:translate-y-px">
              <ArrowLeft size={15} strokeWidth={1.4} />
            </button>
            <button type="button" aria-label="Next frames" onClick={() => jump(1)} className="inline-flex h-10 w-10 items-center justify-center border border-hairline bg-limestone text-banyan transition-[background-color,border-color,color,transform] duration-300 hover:border-banyan hover:bg-banyan hover:text-limestone active:translate-y-px">
              <ArrowRight size={15} strokeWidth={1.4} />
            </button>
          </div>
        </div>

        <div
          ref={viewportRef}
          className="overflow-hidden pb-10 cursor-grab select-none active:cursor-grabbing"
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          style={{ touchAction: 'pan-y' }}
        >
          <div ref={trackRef} className="flex w-max gap-5 px-6 md:gap-6 md:px-12 md:[will-change:transform]">
            {loopItems.map((item, idx) => {
              const ratio = ratios[item.image.src] ?? (item.categoryLabel === 'Balcony View' ? 0.8 : 1.33)
              return (
                <article key={item.key} className="group w-[min(78vw,24rem)] shrink-0 sm:w-auto" aria-hidden={idx >= items.length ? true : undefined}>
                  <div
                    className="relative overflow-hidden border border-hairline bg-[#EBE4D5]"
                    style={{ height: 'clamp(320px, 46vh, 480px)', aspectRatio: `${ratio}` }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-4">
                      <img
                        src={item.image.src}
                        alt={item.image.alt}
                        loading={idx < 3 ? 'eager' : 'lazy'}
                        decoding="async"
                        draggable={false}
                        onLoad={(e) => onImageLoad(item.image.src, e.currentTarget)}
                        className="h-full w-full object-contain object-center transition-transform duration-[1200ms] ease-serenity group-hover:scale-[1.015]"
                      />
                    </div>
                  </div>

                  <div className="mt-0 border border-t-0 border-hairline bg-limestone/75 px-4 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <p className="micro-label text-banyan">{item.categoryLabel}</p>
                      <button
                        type="button"
                        onClick={() => inspect(item)}
                        className="group/inspect inline-flex shrink-0 items-center gap-1.5 font-sans text-[0.62rem] font-medium uppercase tracking-[0.14em] text-lichen transition-colors duration-300 hover:text-terracotta-ink"
                        aria-label={`Inspect ${item.categoryLabel}`}
                      >
                        Inspect Suite <ArrowUpRight size={12} strokeWidth={1.4} aria-hidden="true" className="transition-transform duration-300 group-hover/inspect:-translate-y-0.5 group-hover/inspect:translate-x-0.5" />
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[0.72rem] tracking-[0.01em] text-lichen">
                      <span className="tabular-nums">{item.capacity}</span>
                      <span aria-hidden="true" className="h-3 w-px bg-banyan/15" />
                      <span className="tabular-nums">{item.area}</span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

