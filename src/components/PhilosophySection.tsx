import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowDownRight } from 'lucide-react'
import { photo } from '../data/curatedImages'
import { proximities } from '../data/propertyData'
import { routes } from '../data/site'
import { createSplitReveal } from '../lib/splitTextReveal'
import { TransitionLink } from './TransitionLink'

export function PhilosophySection() {
  const scope = useRef<HTMLElement>(null)
  const canopy = photo(25)
  const verandah = photo(42)
  const matrimandir = proximities[0]
  const serenity = proximities[2]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const revertIntro = createSplitReveal(
          '[data-philosophy-heading], [data-philosophy-intro]',
          {
            scroll: true,
            start: 'top 86%',
            duration: 1.12,
            lineStagger: 0.075,
            wordStagger: 0.01,
          },
        )
        const revertQuote = createSplitReveal('[data-philosophy-quote]', {
          scroll: true,
          start: 'top 82%',
          duration: 1.25,
          lineStagger: 0.1,
          wordStagger: 0.018,
        })

        gsap.utils.toArray<HTMLElement>('[data-parallax-image]').forEach((image) => {
          const figure = image.closest('figure')
          if (!figure) return

          const speed = Number(image.dataset.speed ?? 10)

          gsap.fromTo(
            image,
            { yPercent: -speed },
            {
              yPercent: speed,
              ease: 'none',
              scrollTrigger: {
                trigger: figure,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              },
            },
          )
        })

        return () => {
          revertIntro()
          revertQuote()
        }
      })

      return () => mm.revert()
    },
    { scope },
  )

  return (
    <section
      id="philosophy"
      ref={scope}
      className="relative overflow-hidden border-y border-hairline bg-limestone py-section"
    >
      <div className="editorial-container">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
          <p className="micro-label text-terracotta-ink lg:col-span-2">Philosophy</p>
          <div className="lg:col-span-7 lg:col-start-3">
            <h2
              data-philosophy-heading
              aria-label="A slow day, between canopy and coast."
              className="max-w-[13ch] text-display-2 text-banyan"
            >
              A slow day, between canopy and coast.
            </h2>
          </div>
          <div className="lg:col-span-3 lg:col-start-10 lg:pt-3">
            <p
              data-philosophy-intro
              role="group"
              aria-label="Nature Nest In holds the quiet middle ground between Auroville's red earth and Pondicherry's sea air."
              className="text-lede text-banyan"
            >
              Nature Nest In holds the quiet middle ground between Auroville&apos;s
              red earth and Pondicherry&apos;s sea air.
            </p>
            <p
              data-philosophy-intro
              role="group"
              aria-label="The garden sets the rhythm. The coast stays within reach. The day is yours to spend slowly."
              className="mt-5 text-sm leading-relaxed text-lichen"
            >
              The garden sets the rhythm. The coast stays within reach. The day is
              yours to spend slowly.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-8">
          <figure
            data-image-reveal
            className="lg:col-span-5 lg:col-start-1 lg:pt-20"
          >
            <div className="relative overflow-hidden hairline">
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  data-parallax-image
                  data-speed="10"
                  src={canopy.src}
                  alt={canopy.alt}
                  className="absolute inset-x-0 top-[-17%] h-[134%] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
            <figcaption className="mt-4 flex items-start justify-between gap-6 border-t border-hairline pt-3">
              <span className="micro-label text-lichen">Red earth & canopy</span>
              <span className="micro-label text-lichen/70">Kuilapalayam</span>
            </figcaption>
          </figure>

          <div className="lg:col-span-6 lg:col-start-7 lg:pt-4">
            <p className="micro-label text-terracotta-ink">A note on the pace</p>

            <blockquote
              data-philosophy-quote
              aria-label="We keep the pace gentle. Coffee under the canopy, a book on the balcony, and a fire after dark. The coast is close, but never hurried."
              className="mt-7 max-w-[19ch] font-display text-[clamp(2.1rem,4.1vw,4.5rem)] leading-[1.04] tracking-[-0.025em] text-banyan"
            >
              We keep the pace gentle. Coffee under the canopy, a book on the
              balcony, and a fire after dark. The coast is close, but never
              hurried.
            </blockquote>

            <div className="mt-10 grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] sm:items-end">
              <p data-reveal className="max-w-md text-lede leading-relaxed text-lichen">
                Mornings begin with coffee from the garden house. Afternoons move
                between the balcony and the trees. Evenings gather around the outdoor
                fireplace, under a sky that feels farther away than it is.
              </p>

              <dl className="grid gap-5 border-t border-hairline pt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="micro-label text-lichen">Matrimandir</dt>
                  <dd className="font-sans text-xl font-medium leading-none tabular-nums text-banyan">
                    {matrimandir.distanceKm.toFixed(1)} km
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="micro-label text-lichen">Serenity Beach</dt>
                  <dd className="font-sans text-xl font-medium leading-none tabular-nums text-banyan">
                    {serenity.distanceKm.toFixed(1)} km
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-5 border-t border-hairline pt-6">
              <TransitionLink
                to={routes.suites}
                className="group inline-flex items-center gap-2 text-sm text-banyan"
              >
                <span className="border-b border-hairline pb-1 transition-colors duration-500 group-hover:border-banyan">
                  Find your room
                </span>
                <ArrowDownRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="transition-transform duration-500 ease-serenity group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                />
              </TransitionLink>
              <span className="micro-label text-lichen/70">Auroville · Tamil Nadu</span>
            </div>
          </div>

          <figure
            data-image-reveal
            className="lg:col-span-4 lg:col-start-8 lg:mt-6"
          >
            <div className="relative overflow-hidden hairline">
              <div className="aspect-[16/11] overflow-hidden">
                <img
                  data-parallax-image
                  data-speed="-16"
                  src={verandah.src}
                  alt={verandah.alt}
                  className="absolute inset-x-0 top-[-17%] h-[134%] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
            <figcaption className="mt-4 border-t border-hairline pt-3">
              <span className="micro-label text-lichen">The garden verandah</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
