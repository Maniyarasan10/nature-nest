import { useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ChevronDown } from 'lucide-react'
import { buildingImages, outerSittingImages } from '../data/propertyImages'
import { checkInTime, checkOutTime, rooms } from '../data/propertyData'
import { addDaysToInput, createBookingSelection, suggestedRoomIdForGuests, todayInputValue } from '../lib/booking'
import { createSplitReveal } from '../lib/splitTextReveal'
import { useBooking } from './booking-context'
import { useSmoothScroll } from './smooth-scroll-context'

gsap.registerPlugin(ScrollTrigger)

type HeroProps = { start: boolean }

const guestOptions = [
  { value: 1, label: '1 Guest' },
  { value: 2, label: '2 Guests' },
  { value: 3, label: '3 Guests' },
  { value: 4, label: '4 Guests' },
  { value: 5, label: '5 Guests' },
  { value: 6, label: '6 Guests' },
]

export function Hero({ start }: HeroProps) {
  const scope = useRef<HTMLElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const { scrollTo } = useSmoothScroll()
  const { openBooking } = useBooking()
  const primary = outerSittingImages.find((img) => img.src.includes('nature-nest-07')) ?? buildingImages[0] ?? { src: '', alt: 'Nature Nest In' }

  const today = todayInputValue()
  const initial = useMemo(() => createBookingSelection(), [])
  const [checkIn, setCheckIn] = useState(initial.checkIn)
  const [checkOut, setCheckOut] = useState(initial.checkOut)
  const [guests, setGuests] = useState<number>(2)
  const [roomId, setRoomId] = useState<string>(rooms[0]?.id ?? 'double-room')

  const onCheckIn = (v: string) => {
    setCheckIn(v)
    if (v && checkOut <= v) setCheckOut(addDaysToInput(v, 1))
  }
  const onCheckOut = (v: string) => {
    if (v && checkIn && v <= checkIn) setCheckOut(addDaysToInput(checkIn, 1))
    else setCheckOut(v)
  }

  const onGuests = (v: number) => {
    setGuests(v)
    setRoomId(suggestedRoomIdForGuests(v))
  }

  const submit = () => { openBooking({ selection: { checkIn, checkOut, guests, roomId } }) }

  useGSAP(
    () => {
      if (!start) return
      const mm = gsap.matchMedia()
      const image = scope.current?.querySelector<HTMLElement>('[data-hero-image]')
      const aperture = imageRef.current

      // Desktop/fine-pointer only: clip reveal + continuous parallax scrub.
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px) and (pointer: fine)', () => {
        const revertHeading = createSplitReveal('[data-hero-heading]', { delay: 0.35, lineStagger: 0.1, wordStagger: 0.018 })
        const revertIntro = createSplitReveal('[data-hero-intro]', { delay: 0.7, duration: 1.05, lineStagger: 0.075, wordStagger: 0.008 })
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        if (aperture) tl.fromTo(aperture, { clipPath: 'inset(12% 18% 18% 18%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut' }, 0)
        if (image) tl.fromTo(image, { scale: 1.16, yPercent: -2 }, { scale: 1.04, yPercent: 0, duration: 2.4, ease: 'expo.out', force3D: true }, 0)
        tl.from('[data-hero-meta]', { y: 18, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.65)
          .from('[data-hero-bar]', { y: 24, autoAlpha: 0, duration: 1, ease: 'power3.out' }, 0.95)

        if (image) gsap.to(image, { yPercent: 12, scale: 1.1, ease: 'none', force3D: true, scrollTrigger: { trigger: scope.current, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } })
        gsap.to('[data-hero-content]', { yPercent: -8, autoAlpha: 0.45, ease: 'none', force3D: true, scrollTrigger: { trigger: scope.current, start: 'top top', end: '60% top', scrub: true, invalidateOnRefresh: true } })
        return () => { tl.kill(); revertHeading(); revertIntro() }
      })

      // Mobile/coarse pointer: lightweight entrance only, no continuous scrub/parallax.
      mm.add('(prefers-reduced-motion: no-preference) and ((max-width: 767px) or (pointer: coarse))', () => {
        if (aperture) gsap.set(aperture, { clipPath: 'inset(0% 0% 0% 0%)', clearProps: 'willChange' })
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        if (image) tl.fromTo(image, { scale: 1.03, autoAlpha: 0.9 }, { scale: 1, autoAlpha: 1, duration: 0.9, force3D: true, clearProps: 'transform' }, 0)
        tl.fromTo('[data-hero-heading],[data-hero-intro],[data-hero-meta],[data-hero-bar]', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.75, stagger: 0.05, clearProps: 'transform' }, 0.1)
        return () => { tl.kill() }
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('[data-hero-meta],[data-hero-bar],[data-hero-heading],[data-hero-intro],[data-hero-image]', { clearProps: 'transform,opacity,visibility,filter', autoAlpha: 1, y: 0 })
        if (imageRef.current) gsap.set(imageRef.current, { clipPath: 'inset(0% 0% 0% 0%)' })
      })

      return () => mm.revert()
    },
    { scope, dependencies: [start] },
  )

  return (
    <section id="top" ref={scope} className="relative isolate flex min-h-svh flex-col overflow-hidden bg-banyan text-limestone">
      <div ref={imageRef} className="absolute inset-0 -z-10 overflow-hidden md:[will-change:clip-path]" style={{ clipPath: start ? undefined : 'inset(12% 18% 18% 18%)' }}>
        <img data-hero-image src={primary.src} alt={primary.alt} className="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover md:[will-change:transform]" loading="eager" fetchPriority="high" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-b from-banyan/35 via-banyan/20 to-banyan/65" />
        <div className="absolute inset-0 bg-banyan/10" />
      </div>

      <div data-hero-content className="editorial-container relative flex flex-1 flex-col justify-end pb-[13.5rem] pt-28 sm:pb-40 md:pb-44 md:pt-36">
        <div className="max-w-[58rem]">
          <p data-hero-meta className="micro-label text-limestone/75">Auroville · Pondicherry</p>
          <h1 data-hero-heading className="mt-5 max-w-[11ch] font-display text-[clamp(2.85rem,8.5vw,7.2rem)] leading-[0.92] tracking-[-0.025em] text-limestone md:mt-6">
            A quiet garden sanctuary.
          </h1>
          <p data-hero-intro className="mt-5 max-w-[34rem] font-body text-[0.98rem] leading-[1.7] text-limestone/82 sm:text-[1.1rem] md:mt-7 md:leading-[1.75]">
            A small garden stay near Abri, Kuilapalayam. Slow mornings, green air, the sea close by.
          </p>

          <div data-hero-meta className="mt-7 md:mt-9">
            <button type="button" onClick={() => scrollTo('#suites', { offset: -80 })} data-cursor="explore" className="group inline-flex items-center gap-3 border-b border-limestone/35 pb-2 font-sans text-[0.72rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 hover:border-limestone">
              Explore the suites
              <ArrowDown size={14} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      <div data-hero-bar className="absolute inset-x-0 bottom-0 z-10 pb-4 md:pb-7">
        <div className="editorial-container">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-2 md:flex md:flex-wrap md:items-stretch md:justify-center md:gap-3">
            <label className="group min-w-0 rounded-[1.35rem] border border-limestone/14 bg-banyan/55 px-3.5 py-2.5 transition-colors duration-300 hover:bg-banyan/70 md:min-w-[10.5rem] md:rounded-full md:bg-banyan/35 md:px-5 md:py-3 md:backdrop-blur-md">
              <span className="flex items-center justify-between gap-2">
                <span className="micro-label text-[0.54rem] text-limestone/55 md:text-[0.6rem]">Check-in</span>
                <span className="hidden font-sans text-[0.58rem] tracking-[0.08em] tabular-nums text-limestone/42 sm:inline">{checkInTime}</span>
              </span>
              <input type="date" min={today} value={checkIn} onChange={(e) => onCheckIn(e.target.value)} className="mt-1 h-6 w-full min-w-0 bg-transparent font-sans text-[0.78rem] tabular-nums text-limestone outline-none [color-scheme:dark] md:mt-1.5 md:h-auto md:text-[0.84rem]" aria-label={`Check-in date (from ${checkInTime})`} />
            </label>

            <label className="group min-w-0 rounded-[1.35rem] border border-limestone/14 bg-banyan/55 px-3.5 py-2.5 transition-colors duration-300 hover:bg-banyan/70 md:min-w-[10.5rem] md:rounded-full md:bg-banyan/35 md:px-5 md:py-3 md:backdrop-blur-md">
              <span className="flex items-center justify-between gap-2">
                <span className="micro-label text-[0.54rem] text-limestone/55 md:text-[0.6rem]">Check-out</span>
                <span className="hidden font-sans text-[0.58rem] tracking-[0.08em] tabular-nums text-limestone/42 sm:inline">{checkOutTime}</span>
              </span>
              <input type="date" min={addDaysToInput(checkIn || today, 1)} value={checkOut} onChange={(e) => onCheckOut(e.target.value)} className="mt-1 h-6 w-full min-w-0 bg-transparent font-sans text-[0.78rem] tabular-nums text-limestone outline-none [color-scheme:dark] md:mt-1.5 md:h-auto md:text-[0.84rem]" aria-label={`Check-out date (until ${checkOutTime})`} />
            </label>

            <label className="group relative min-w-0 rounded-[1.35rem] border border-limestone/14 bg-banyan/55 px-3.5 py-2.5 transition-colors duration-300 hover:bg-banyan/70 md:min-w-[9rem] md:rounded-full md:bg-banyan/35 md:px-5 md:py-3 md:backdrop-blur-md">
              <span className="micro-label block text-[0.54rem] text-limestone/55 md:text-[0.6rem]">Guests</span>
              <select value={guests} onChange={(e) => onGuests(Number(e.target.value))} className="mt-1 h-6 w-full min-w-0 appearance-none bg-transparent pr-5 font-sans text-[0.78rem] tabular-nums text-limestone outline-none [color-scheme:dark] md:mt-1.5 md:h-auto md:text-[0.84rem]" aria-label="Number of guests">
                {guestOptions.map((g) => (<option key={g.value} value={g.value} className="bg-banyan text-limestone">{g.label}</option>))}
              </select>
              <ChevronDown size={13} strokeWidth={1.5} className="pointer-events-none absolute right-3.5 top-[1.95rem] text-limestone/50 md:right-4 md:top-[2.3rem]" aria-hidden="true" />
            </label>

            <label className="group relative hidden min-w-0 rounded-full border border-limestone/14 bg-banyan/35 px-5 py-3 transition-colors duration-300 hover:bg-banyan/60 md:block md:min-w-[12rem] md:backdrop-blur-md">
              <span className="micro-label block text-[0.6rem] text-limestone/55">Room</span>
              <select value={roomId} onChange={(e) => setRoomId(e.target.value)} className="mt-1.5 w-full appearance-none bg-transparent pr-5 font-sans text-[0.84rem] text-limestone outline-none [color-scheme:dark]" aria-label="Room selection">
                {rooms.map((r) => (<option key={r.id} value={r.id} className="bg-banyan text-limestone">{r.name}</option>))}
              </select>
              <ChevronDown size={14} strokeWidth={1.5} className="pointer-events-none absolute right-4 top-[2.3rem] text-limestone/50" aria-hidden="true" />
            </label>

            <div className="flex md:min-w-[11.5rem]">
              <button type="button" onClick={submit} data-cursor="open" className="flex min-h-[3.1rem] w-full items-center justify-center whitespace-nowrap rounded-[1.35rem] border border-limestone/20 bg-limestone px-4 font-sans text-[0.62rem] font-medium uppercase tracking-[0.14em] text-banyan transition-all duration-300 hover:border-terracotta hover:bg-terracotta hover:text-limestone md:min-h-0 md:rounded-full md:px-7 md:text-[0.68rem] md:tracking-[0.16em]">
                <span className="md:hidden">Reserve</span><span className="hidden md:inline">Check Availability</span>
              </button>
            </div>
          </div>
          <p className="mx-auto mt-2 max-w-5xl text-center font-sans text-[0.56rem] uppercase tracking-[0.12em] tabular-nums text-limestone/45 md:hidden">Check-in {checkInTime} · Check-out {checkOutTime}</p>
        </div>
      </div>
    </section>
  )
}











