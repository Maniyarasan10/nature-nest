import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import { balconyImages, campfireImages, outerSittingImages } from '../data/propertyImages'
import type { PropertyImage } from '../data/propertyImages'

type Item = {
  id: string
  index: string
  kind: 'ground' | 'experience'
  title: string
  meta: string
  distance: string
  note: string
  image: PropertyImage
}

const items: Item[] = [
  {
    id: 'campfire',
    index: '01',
    kind: 'ground',
    title: 'Starlit Campfire Lounge',
    meta: 'On the grounds',
    distance: 'At the property',
    note: 'Stone-ringed fire, open sky, and the hush of Kuilapalayam after dark.',
    image: (campfireImages[0] ?? outerSittingImages[0])!,
  },
  {
    id: 'garden',
    index: '02',
    kind: 'ground',
    title: 'Banyan Garden & Morning Coffee',
    meta: 'On the grounds',
    distance: 'At the property',
    note: 'Red earth, banyan shade, and the first cup poured slowly in the garden.',
    image: (outerSittingImages[0] ?? campfireImages[0])!,
  },
  {
    id: 'balconies',
    index: '03',
    kind: 'ground',
    title: 'Private Sanctuary Balconies',
    meta: 'On the grounds',
    distance: 'Every suite',
    note: 'A private edge of green air - for reading, breathing, and doing nothing well.',
    image: (balconyImages[0] ?? outerSittingImages[1])!,
  },
  {
    id: 'matrimandir',
    index: '04',
    kind: 'experience',
    title: 'Matrimandir',
    meta: 'Auroville',
    distance: '2.6 km',
    note: 'The golden quiet at the centre of Auroville. Best reached at first light.',
    image: (outerSittingImages[2] ?? outerSittingImages[0])!,
  },
  {
    id: 'serenity',
    index: '05',
    kind: 'experience',
    title: 'Serenity Beach',
    meta: 'Bay of Bengal',
    distance: '3.93 km',
    note: 'Soft sand and early surf, a short ride east before breakfast.',
    image: (outerSittingImages[1] ?? campfireImages[0])!,
  },
  {
    id: 'white-town',
    index: '06',
    kind: 'experience',
    title: 'White Town Promenade',
    meta: 'Pondicherry',
    distance: '6.8 km',
    note: 'Pastel streets and the sea wall - best when the afternoon light softens.',
    image: (outerSittingImages[3] ?? balconyImages[1] ?? outerSittingImages[0])!,
  },
]

export function GroundsAndExperiences() {
  const sectionRef = useRef<HTMLElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const xTo = useRef<((v: number) => void) | null>(null)
  const yTo = useRef<((v: number) => void) | null>(null)
  const rX = useRef<((v: number) => void) | null>(null)
  const rY = useRef<((v: number) => void) | null>(null)
  const [active, setActive] = useState(0)
  const current = items[active]

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const card = previewRef.current
      if (!card) return
      gsap.set(card, { autoAlpha: 0.92, scale: 0.98 })
      xTo.current = gsap.quickTo(card, 'x', { duration: 0.7, ease: 'power3.out' })
      yTo.current = gsap.quickTo(card, 'y', { duration: 0.7, ease: 'power3.out' })
      rX.current = gsap.quickTo(card, 'rotationX', { duration: 0.9, ease: 'power3.out' })
      rY.current = gsap.quickTo(card, 'rotationY', { duration: 0.9, ease: 'power3.out' })
      const show = () => gsap.to(card, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power3.out' })
      const section = sectionRef.current
      section?.addEventListener('pointerenter', show)
      return () => { section?.removeEventListener('pointerenter', show) }
    })
    return () => mm.revert()
  }, { scope: sectionRef })

  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const rect = sectionRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    xTo.current?.(nx * 50)
    yTo.current?.(ny * 36)
    rY.current?.(nx * 8)
    rX.current?.(-ny * 8)
  }

  const onLeave = () => {
    xTo.current?.(0); yTo.current?.(0); rX.current?.(0); rY.current?.(0)
  }

  return (
    <section ref={sectionRef} onPointerMove={onMove} onPointerLeave={onLeave} className="relative overflow-hidden bg-limestone py-section" aria-labelledby="grounds-heading">
      <div className="editorial-container">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="micro-label text-terracotta-ink">Grounds & experiences</p>
            <h2 id="grounds-heading" data-reveal className="mt-6 max-w-[12ch] text-display-2 text-banyan">
              Within the garden. Beyond the gate.
            </h2>
          </div>
          <p data-reveal className="max-w-md text-lichen lg:col-span-4 lg:col-start-9">
            The property holds its own quiet rituals - and Auroville, the sea, and Pondicherry are close enough to wander.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <ul className="border-t border-hairline">
              {items.map((item, i) => {
                const isActive = i === active
                return (
                  <li key={item.id} className="border-b border-hairline">
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      aria-pressed={isActive}
                      className="group grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-4 py-5 text-left transition-colors duration-300"
                      data-cursor="explore"
                    >
                      <span className="micro-label pt-1 tabular-nums text-lichen/70">{item.index}</span>
                      <span>
                        <span className={`block font-display text-[clamp(1.5rem,2.6vw,2.4rem)] leading-[1.02] tracking-[-0.02em] transition-colors duration-300 ${isActive ? 'text-banyan' : 'text-banyan/65 group-hover:text-banyan'}`}>
                          {item.title}
                        </span>
                        <span className="mt-2 block font-sans text-[0.72rem] uppercase tracking-[0.14em] text-lichen">{item.meta}</span>
                        <span className={`mt-3 block max-w-[36rem] text-[0.92rem] leading-relaxed text-lichen transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                          {item.note}
                        </span>
                      </span>
                      <span className="flex items-center gap-2 pt-2 font-sans text-[0.72rem] tabular-nums tracking-[0.04em] text-lichen">
                        <span className={isActive ? 'text-terracotta-ink' : ''}>{item.distance}</span>
                        <ArrowUpRight size={14} strokeWidth={1.4} aria-hidden="true" className={`transition-transform duration-300 ${isActive ? 'translate-x-0.5 -translate-y-0.5 text-terracotta' : ''}`} />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="relative hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div className="sticky top-28">
              <div ref={previewRef} className="will-change-transform [transform-style:preserve-3d]">
                <figure className="overflow-hidden border border-hairline bg-travertine">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    {current.image && (
                      <img
                        key={current.image.src}
                        src={current.image.src}
                        alt={current.image.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-opacity duration-500"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-banyan/35 via-transparent to-transparent" />
                    <figcaption className="absolute inset-x-0 bottom-0 p-5">
                      <p className="micro-label text-limestone/80">{current.meta}</p>
                      <p className="mt-2 font-display text-[1.6rem] leading-[1.05] tracking-[-0.02em] text-limestone">{current.title}</p>
                    </figcaption>
                  </div>
                </figure>
                <p className="mt-4 font-sans text-[0.72rem] uppercase tracking-[0.14em] text-lichen">
                  <span className="tabular-nums text-terracotta-ink">{current.index}</span>
                  <span className="mx-3 text-banyan/20">/</span>
                  {current.distance}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile preview */}
        <figure className="mt-10 overflow-hidden border border-hairline bg-travertine lg:hidden">
          <div className="relative aspect-[4/3]">
            {current.image && <img src={current.image.src} alt={current.image.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-banyan/60 to-transparent p-5 pt-16">
              <p className="micro-label text-limestone/75">{current.index} · {current.distance}</p>
              <p className="mt-1 font-display text-2xl tracking-[-0.02em] text-limestone">{current.title}</p>
            </div>
          </div>
        </figure>
      </div>
    </section>
  )
}
