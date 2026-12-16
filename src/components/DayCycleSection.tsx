import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { MoveHorizontal } from 'lucide-react'
import { buildingImages, campfireImages, outerSittingImages } from '../data/propertyImages'
import type { PropertyImage } from '../data/propertyImages'

type Period = {
  id: string
  label: string
  kicker: string
  title: string
  description: string
  moments: readonly [string, string]
  primary: PropertyImage
  secondary: PropertyImage
  wash: string
  accent: string
  imageFilter: string
}

const p = (arr: PropertyImage[], i: number) => arr[i] ?? arr[0]

const periods: readonly Period[] = [
  {
    id: 'morning',
    label: 'Morning',
    kicker: '06:00 - 10:00',
    title: 'The garden stirs.',
    description: 'Coffee on the balcony, a slow page in the light, and the first birds crossing the trees. The day wakes gently from here.',
    moments: ['Balcony coffee', 'Garden birdsong'],
    primary: p(outerSittingImages, 0),
    secondary: p(outerSittingImages, 3),
    wash: 'rgba(246, 242, 234, 0.08)',
    accent: '#C8A46A',
    imageFilter: 'saturate(0.82) brightness(1.04) sepia(0.08)',
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    kicker: '12:00 - 16:00',
    title: 'Shade & stillness.',
    description: 'The house cools, the curtains breathe, and time loosens. Read, nap, or do nothing at all - the garden keeps the hours.',
    moments: ['Shaded interiors', 'Unhurried rest'],
    primary: p(buildingImages, 1),
    secondary: p(buildingImages, 0),
    wash: 'rgba(235, 228, 213, 0.06)',
    accent: '#9E7B4F',
    imageFilter: 'saturate(0.74) brightness(0.98) sepia(0.1)',
  },
  {
    id: 'golden-hour',
    label: 'Golden Hour',
    kicker: '17:00 - 18:30',
    title: 'Everything turns amber.',
    description: 'The red earth path glows, the balcony catches the last warmth, and the property settles into its most cinematic light.',
    moments: ['Amber light', 'Balcony glow'],
    primary: p(outerSittingImages, 1),
    secondary: p(outerSittingImages, 2),
    wash: 'rgba(181, 101, 71, 0.14)',
    accent: '#B56547',
    imageFilter: 'saturate(0.95) brightness(0.96) sepia(0.16) hue-rotate(-6deg)',
  },
  {
    id: 'evening',
    label: 'Evening',
    kicker: '19:00 onward',
    title: 'The fire is lit.',
    description: 'The outdoor fireplace gathers the night. Stars over the lawn, crickets in the dark, and nowhere else you need to be.',
    moments: ['Starlit lawn', 'Outdoor fireplace'],
    primary: p(campfireImages, 0),
    secondary: p(campfireImages, 1),
    wash: 'rgba(27, 36, 30, 0.28)',
    accent: '#D8B89A',
    imageFilter: 'saturate(0.58) brightness(0.72) sepia(0.08)',
  },
] as const

export function DayCycleSection() {
  const scope = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const current = periods[active]

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.fromTo('[data-day-visual]', { autoAlpha: 0.35, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.7, clearProps: 'transform' })
        .fromTo('[data-day-copy]', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.04, clearProps: 'transform' }, 0.05)
      return () => { tl.kill() }
    })
    return () => mm.revert()
  }, { scope, dependencies: [active] })

  return (
    <section ref={scope} id="day-cycle" aria-labelledby="day-cycle-heading" className="bg-banyan py-section text-limestone">
      <div className="editorial-container">
        <div className="grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-6">
            <p className="micro-label text-limestone/60">Daily rhythm</p>
            <div className="mt-6 h-px w-10 bg-terracotta/70" aria-hidden="true" />
            <h2 id="day-cycle-heading" data-reveal className="mt-6 max-w-[14ch] text-display-2 text-limestone">
              One garden, four turns of light.
            </h2>
          </div>
          <p data-reveal className="max-w-[24rem] text-limestone/70 lg:col-span-4 lg:col-start-9 lg:pb-2">
            Move through the day. The mood and the small rituals change with it.
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          {periods.map((period, i) => (
            <button key={period.id} type="button" onClick={() => setActive(i)} aria-pressed={i === active}
              className={`border px-4 py-2 font-sans text-[0.68rem] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${i === active ? 'border-limestone bg-limestone text-banyan' : 'border-limestone/25 text-limestone/70 hover:border-limestone/60 hover:text-limestone'}`}>
              {period.label}
            </button>
          ))}
          <span className="ml-auto hidden items-center gap-2 font-sans text-[0.68rem] uppercase tracking-[0.16em] text-limestone/45 md:inline-flex">
            <MoveHorizontal size={13} strokeWidth={1.5} aria-hidden="true" />
            Choose a moment
          </span>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <figure data-day-visual className="relative overflow-hidden border border-limestone/10" style={{ backgroundColor: current.wash }}>
              <img src={current.primary.src} alt={current.primary.alt} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover object-center transition-[filter] duration-700 sm:aspect-[5/4]" style={{ filter: current.imageFilter }} />
              <div className="pointer-events-none absolute inset-0 mix-blend-multiply" style={{ backgroundColor: current.wash }} />
              <figcaption className="absolute bottom-0 left-0 p-5 font-sans text-[0.68rem] uppercase tracking-[0.16em] text-limestone/80">{current.kicker}</figcaption>
            </figure>
          </div>

          <div className="flex flex-col justify-center lg:col-span-4 lg:col-start-9">
            <p data-day-copy className="micro-label" style={{ color: current.accent }}>{current.kicker}</p>
            <h3 data-day-copy className="mt-4 font-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.05] tracking-[-0.02em] text-limestone">{current.title}</h3>
            <p data-day-copy className="mt-6 max-w-[34ch] text-limestone/72">{current.description}</p>
            <ul className="mt-8 space-y-3 border-t border-limestone/15 pt-6">
              {current.moments.map((m) => (
                <li key={m} data-day-copy className="flex items-center gap-3 font-sans text-[0.78rem] uppercase tracking-[0.14em] text-limestone/65">
                  <span className="h-px w-4" style={{ backgroundColor: current.accent }} aria-hidden="true" />
                  {m}
                </li>
              ))}
            </ul>
            <figure data-day-copy className="mt-10 overflow-hidden border border-limestone/10">
              <img src={current.secondary.src} alt={current.secondary.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover object-center" style={{ filter: current.imageFilter }} />
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
