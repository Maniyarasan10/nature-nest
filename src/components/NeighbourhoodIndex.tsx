import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import { LocalVignette } from './LocalVignette'
import type { VignetteId } from './LocalVignette'

type Experience = {
  id: VignetteId
  index: string
  title: string
  area: string
  time: string
  distance: string
  note: string
}

const experiences: Experience[] = [
  {
    id: 'matrimandir',
    index: '01',
    title: 'Dawn Meditation at Matrimandir',
    area: 'Auroville · west',
    time: 'First light',
    distance: '2.6 km',
    note: 'Leave before the heat settles. The ride west is quiet, and the gardens are at their stillest.',
  },
  {
    id: 'serenity',
    index: '02',
    title: 'Morning Surf at Serenity Beach',
    area: 'Bay of Bengal · east',
    time: 'Early morning',
    distance: '3.93 km',
    note: 'Sea air, soft sand, and the first sets rolling in. Go early and let the day begin salt-brushed.',
  },
  {
    id: 'white-town',
    index: '03',
    title: 'French Quarter Walk in White Town',
    area: 'Pondicherry · south-east',
    time: 'Late afternoon',
    distance: '6.8 km',
    note: 'Pastel facades, shuttered windows, and streets that end at the sea. The light softens after four.',
  },
  {
    id: 'fireside',
    index: '04',
    title: 'Evening Fireside & Artisanal Coffee in the Garden',
    area: 'Nature Nest In · at home',
    time: 'After dark',
    distance: 'On-site',
    note: 'Stay in. Coffee from the garden house, a chair by the fire, and nowhere else to be.',
  },
]

export function NeighbourhoodIndex() {
  const sectionRef = useRef<HTMLElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const xTo = useRef<((value: number) => void) | null>(null)
  const yTo = useRef<((value: number) => void) | null>(null)
  const rotateXTo = useRef<((value: number) => void) | null>(null)
  const rotateYTo = useRef<((value: number) => void) | null>(null)
  const tiltEnabled = useRef(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const activeExperience = experiences[activeIndex] ?? experiences[0]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(
        '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const card = previewRef.current
          if (!card) return

          tiltEnabled.current = true
          gsap.set(card, { transformPerspective: 1100 })
          xTo.current = gsap.quickTo(card, 'x', {
            duration: 0.9,
            ease: 'power3.out',
          })
          yTo.current = gsap.quickTo(card, 'y', {
            duration: 0.9,
            ease: 'power3.out',
          })
          rotateXTo.current = gsap.quickTo(card, 'rotationX', {
            duration: 1.1,
            ease: 'power3.out',
          })
          rotateYTo.current = gsap.quickTo(card, 'rotationY', {
            duration: 1.1,
            ease: 'power3.out',
          })

          return () => {
            tiltEnabled.current = false
            xTo.current = null
            yTo.current = null
            rotateXTo.current = null
            rotateYTo.current = null
            gsap.set(card, { clearProps: 'transform' })
          }
        },
      )

      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!tiltEnabled.current || event.pointerType !== 'mouse') return
    const rect = sectionRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5

    xTo.current?.(x * 24)
    yTo.current?.(y * 18)
    rotateXTo.current?.(y * -6)
    rotateYTo.current?.(x * 8)
  }

  const resetPreview = () => {
    xTo.current?.(0)
    yTo.current?.(0)
    rotateXTo.current?.(0)
    rotateYTo.current?.(0)
  }

  return (
    <section
      id="neighbourhood"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPreview}
      className="relative overflow-hidden border-b border-hairline bg-travertine py-section"
    >
      <div className="editorial-container">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
          <p className="micro-label text-terracotta-ink lg:col-span-2">Field notes</p>
          <div className="lg:col-span-6 lg:col-start-3">
            <h2
              data-reveal
              className="max-w-[13ch] text-display-2 text-banyan"
            >
              The neighbourhood, at an unhurried pace.
            </h2>
          </div>
          <div className="lg:col-span-3 lg:col-start-10 lg:pt-3">
            <p data-reveal className="text-lede text-banyan">
              Four ways to let the day unfold, from the first light on the dome to
              the last ember in the garden.
            </p>
            <p data-reveal className="mt-5 text-sm leading-relaxed text-lichen">
              Distances are measured from the gate. Bicycles and cars can be
              arranged at the 24-hour front desk.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <div className="border-t border-hairline">
              {experiences.map((experience, index) => {
                const isActive = index === activeIndex

                return (
                  <button
                    key={experience.id}
                    type="button"
                    aria-pressed={isActive}
                    aria-label={`Preview ${experience.title}, ${experience.distance}`}
                    onPointerEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onClick={() => setActiveIndex(index)}
                    className="group relative grid w-full grid-cols-[1.75rem_minmax(0,1fr)] gap-x-4 gap-y-4 border-b border-hairline py-6 text-left transition-colors duration-500 ease-serenity hover:bg-limestone/35 focus-visible:bg-limestone/35 lg:grid-cols-[2.5rem_minmax(0,1fr)_8.5rem] lg:items-start lg:gap-x-6 lg:py-7"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-px origin-top bg-terracotta transition-transform duration-700 ease-serenity ${
                        isActive ? 'scale-y-100' : 'scale-y-0'
                      }`}
                    />

                    <span
                      className={`micro-label pt-1 transition-colors duration-500 ${
                        isActive ? 'text-terracotta-ink' : 'text-lichen/65'
                      }`}
                    >
                      {experience.index}
                    </span>

                    <span className="min-w-0">
                      <span className="flex items-start gap-4">
                        <span className="relative h-20 w-16 shrink-0 overflow-hidden border border-hairline bg-banyan lg:hidden">
                          <LocalVignette
                            id={experience.id}
                            className="h-full w-full"
                          />
                        </span>

                        <span className="min-w-0">
                          <span
                            className={`block font-display text-[clamp(1.45rem,2.45vw,2.2rem)] leading-[1.02] tracking-[-0.02em] transition-colors duration-500 ${
                              isActive ? 'text-terracotta-ink' : 'text-banyan'
                            }`}
                          >
                            {experience.title}
                          </span>
                          <span className="mt-3 block max-w-lg text-sm leading-relaxed text-lichen">
                            {experience.note}
                          </span>
                          <span className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                            <span className="micro-label text-lichen/70">
                              {experience.area}
                            </span>
                            <span className="micro-label text-lichen/50">
                              {experience.time}
                            </span>
                          </span>
                        </span>
                      </span>
                    </span>

                    <span className="col-span-2 flex items-baseline justify-between gap-4 pl-11 lg:col-span-1 lg:block lg:pl-0 lg:text-right">
                      <span className="block font-sans text-xl font-medium leading-none tabular-nums text-banyan">
                        {experience.distance}
                      </span>
                      <span
                        className={`micro-label mt-2 inline-flex items-center gap-1.5 transition-colors duration-500 ${
                          isActive ? 'text-terracotta-ink' : 'text-lichen/55'
                        }`}
                      >
                        {isActive ? 'In view' : 'Preview'}
                        <ArrowUpRight
                          size={12}
                          strokeWidth={1.5}
                          aria-hidden="true"
                          className={`transition-transform duration-500 ease-serenity ${
                            isActive ? 'translate-x-0.5 -translate-y-0.5' : ''
                          }`}
                        />
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-lichen">
              Distances are approximate. Airport transfers, bicycles, and cars can
              be arranged with the front desk.
            </p>
          </div>

          <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div aria-hidden="true" className="lg:sticky lg:top-28">
              <div className="flex items-baseline justify-between gap-4 border-t border-hairline pt-4">
                <p className="micro-label text-lichen">Framed preview</p>
                <p className="micro-label text-lichen/55">Hover the index</p>
              </div>

              <div className="relative mt-5">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-3 translate-y-3 border border-hairline bg-travertine/70"
                />

                <div
                  ref={previewRef}
                  className="relative border border-hairline bg-limestone p-3 [transform-style:preserve-3d] [will-change:transform]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-banyan">
                    {experiences.map((experience, index) => {
                      const isVisible = index === activeIndex

                      return (
                        <div
                          key={experience.id}
                          aria-hidden="true"
                          className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-serenity ${
                            isVisible
                              ? 'scale-100 opacity-100'
                              : 'scale-[1.025] opacity-0'
                          }`}
                        >
                          <LocalVignette
                            id={experience.id}
                            className="h-full w-full"
                          />
                          <div className="absolute inset-0 bg-linear-to-t from-banyan/85 via-banyan/5 to-transparent" />
                          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5">
                            <div>
                              <p className="micro-label text-limestone/60">
                                {experience.area}
                              </p>
                              <p className="mt-2 max-w-[15ch] font-display text-[1.65rem] leading-[0.98] tracking-[-0.02em] text-limestone">
                                {experience.title}
                              </p>
                            </div>
                            <span className="micro-label shrink-0 text-limestone/55">
                              {experience.index}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-4 px-1 pt-3">
                    <p className="micro-label text-lichen">
                      Nature Nest In · local edit
                    </p>
                    <p className="micro-label tabular-nums text-lichen/60">
                      {activeExperience.distance}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-6 max-w-xs text-sm leading-relaxed text-lichen">
                The card follows your cursor, but the day stays your own.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
