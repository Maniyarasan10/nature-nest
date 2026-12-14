import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { heroImages } from '../data/propertyImages'
import { proximities } from '../data/propertyData'
import { createSplitReveal } from '../lib/splitTextReveal'
import { useSmoothScroll } from './smooth-scroll-context'

type HeroProps = {
  start: boolean
}

export function Hero({ start }: HeroProps) {
  const scope = useRef<HTMLElement>(null)
  const { scrollTo } = useSmoothScroll()
  const primary = heroImages[0]
  const matrimandir = proximities[0]
  const beach = proximities[2]

  useGSAP(
    () => {
      if (!start) return

      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const image = scope.current?.querySelector<HTMLElement>(
          '[data-hero-image]',
        )
        const revertHeading = createSplitReveal('[data-hero-heading]', {
          delay: 0.5,
          lineStagger: 0.1,
          wordStagger: 0.018,
        })
        const revertIntro = createSplitReveal('[data-hero-intro]', {
          delay: 0.78,
          duration: 1.05,
          lineStagger: 0.075,
          wordStagger: 0.008,
        })

        const timeline = gsap.timeline({
          defaults: { ease: 'expo.out' },
        })

        if (image) {
          timeline.fromTo(
            image,
            { scale: 1.12 },
            { scale: 1, duration: 3.1, ease: 'expo.out' },
            0,
          )
        }

        timeline
          .from(
            '[data-hero-copy]',
            { y: 16, autoAlpha: 0, duration: 1.05, stagger: 0.1 },
            0.92,
          )
          .from(
            '[data-hero-meta]',
            { y: 16, autoAlpha: 0, duration: 0.9, stagger: 0.08 },
            1.05,
          )

        if (image) {
          gsap.to(image, {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: scope.current,
              start: 'top 5rem',
              end: 'bottom top',
              scrub: 1.1,
            },
          })
        }

        gsap.to('[data-hero-content]', {
          y: -28,
          ease: 'none',
          scrollTrigger: {
            trigger: scope.current,
            start: 'top 5rem',
            end: 'bottom top',
            scrub: 1.4,
          },
        })

        return () => {
          timeline.kill()
          revertHeading()
          revertIntro()
        }
      })

      return () => mm.revert()
    },
    { scope, dependencies: [start] },
  )

  return (
    <section
      id="top"
      ref={scope}
      className="relative isolate min-h-svh overflow-hidden bg-banyan text-limestone"
    >
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <img
          data-hero-image
          src={primary.src}
          alt={primary.alt}
          className="absolute inset-x-0 top-[-6%] h-[112%] w-full object-cover [will-change:transform]"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-banyan/25" />
        <div className="absolute inset-x-0 top-0 h-48 bg-linear-to-b from-banyan/65 via-banyan/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[78%] bg-linear-to-t from-banyan via-banyan/70 to-transparent" />
        <div className="absolute inset-y-0 left-0 w-2/3 bg-linear-to-r from-banyan/45 to-transparent" />
      </div>

      <div className="editorial-container relative flex min-h-svh flex-col pb-40 pt-28 lg:pb-44 lg:pt-32">
        <div
          data-hero-content
          className="hero-content mt-auto max-w-5xl pt-20 sm:pt-24 lg:pt-28"
        >
          <h1
            data-hero-heading
            aria-label="Quiet Sanctuary in the Heart of Auroville"
            className="mt-5 max-w-[13ch] text-[clamp(2.75rem,6.2vw,6.75rem)] leading-[0.88] tracking-[-0.025em] text-limestone sm:mt-6"
          >
            Quiet Sanctuary in the <em className="italic">Heart</em> of
            Auroville
          </h1>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,28rem)_1fr] lg:items-end lg:gap-16">
            <div>
              <p
                data-hero-intro
                role="group"
                aria-label="A quiet red-earth retreat where tropical canopy, lime plaster, and the slow light of Auroville meet the Pondicherry coast."
                className="hero-copy max-w-md text-lede leading-relaxed text-limestone/80"
              >
                A quiet red-earth retreat where tropical canopy, lime plaster,
                and the slow light of Auroville meet the Pondicherry coast.
              </p>

              <div
                data-hero-copy
                className="hero-actions mt-7 flex flex-wrap items-center gap-x-7 gap-y-4"
              >
                <button
                  type="button"
                  onClick={() => scrollTo('#stay')}
                  className="group inline-flex items-center gap-3 border border-limestone/40 px-5 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 ease-serenity hover:border-limestone hover:bg-limestone hover:text-banyan"
                >
                  Explore the stay
                  <ArrowDown
                    size={14}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="transition-transform duration-500 ease-serenity group-hover:translate-y-0.5"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('#story')}
                  className="group inline-flex items-center gap-2 text-sm text-limestone/80 transition-colors hover:text-limestone"
                >
                  <span className="border-b border-limestone/30 pb-1 transition-colors group-hover:border-limestone">
                    The story
                  </span>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </div>

            <dl
              className="hero-distances hidden max-w-sm grid-cols-2 gap-x-8 gap-y-5 border-t border-limestone/20 pt-5 lg:grid lg:justify-self-end"
              aria-label="Nearby distances"
            >
              <div data-hero-meta>
                <dt className="micro-label text-limestone/55">Matrimandir</dt>
                <dd className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-limestone">
                  {matrimandir.distanceKm.toFixed(1)} km
                </dd>
              </div>
              <div data-hero-meta>
                <dt className="micro-label text-limestone/55">Serenity Beach</dt>
                <dd className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-limestone">
                  {beach.distanceKm.toFixed(1)} km
                </dd>
              </div>
              <div data-hero-meta className="col-span-2">
                <dt className="micro-label text-limestone/55">The stay</dt>
                <dd className="mt-2 text-xs leading-relaxed text-limestone/70">
                  Three signature rooms · 60–120 m² · private balconies
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
