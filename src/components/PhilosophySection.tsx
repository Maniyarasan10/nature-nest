import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { balconyImages, buildingImages, outerSittingImages } from '../data/propertyImages'

gsap.registerPlugin(ScrollTrigger, SplitText)

export function PhilosophySection() {
  const scope = useRef<HTMLElement>(null)
  const primary = outerSittingImages[1] ?? buildingImages[0] ?? outerSittingImages[0]
  const detail = balconyImages[0] ?? outerSittingImages[2] ?? buildingImages[0]

  useGSAP(() => {
    const mm = gsap.matchMedia()
    const primaryImg = scope.current?.querySelector<HTMLElement>('[data-philo-primary-img]')
    const detailFrame = scope.current?.querySelector<HTMLElement>('[data-philo-detail]')
    const quote = scope.current?.querySelector<HTMLElement>('[data-philo-quote]')

    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px) and (pointer: fine)', () => {
      if (primaryImg) gsap.fromTo(primaryImg, { yPercent: -8 }, { yPercent: 8, ease: 'none', force3D: true, scrollTrigger: { trigger: primaryImg.closest('figure'), start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } })
      if (detailFrame) gsap.fromTo(detailFrame, { yPercent: 10 }, { yPercent: -10, ease: 'none', force3D: true, scrollTrigger: { trigger: detailFrame, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } })
      let split: SplitText | null = null
      if (quote) {
        split = SplitText.create(quote, { type: 'lines,words', mask: 'lines', autoSplit: true })
        gsap.set(split.words, { opacity: 0.18 })
        gsap.to(split.words, { opacity: 1, stagger: 0.03, ease: 'none', scrollTrigger: { trigger: quote, start: 'top 78%', end: 'bottom 45%', scrub: true, invalidateOnRefresh: true } })
      }
      return () => { split?.revert() }
    })

    mm.add('(prefers-reduced-motion: no-preference) and ((max-width: 767px) or (pointer: coarse))', () => {
      if (quote) gsap.fromTo(quote, { autoAlpha: 0.55 }, { autoAlpha: 1, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: quote, start: 'top 85%', once: true } })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      if (quote) gsap.set(quote, { opacity: 1, clearProps: 'all' })
      if (primaryImg) gsap.set(primaryImg, { clearProps: 'transform' })
      if (detailFrame) gsap.set(detailFrame, { clearProps: 'transform' })
    })

    return () => mm.revert()
  }, { scope })

  return (
    <section ref={scope} className="bg-travertine py-section" aria-labelledby="philosophy-heading">
      <div className="editorial-container">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8 lg:items-end">
          <div className="lg:col-span-7">
            <p className="micro-label text-terracotta-ink">The philosophy</p>
            <h2 id="philosophy-heading" data-reveal className="mt-6 max-w-[12ch] text-display-2 text-banyan">
              A quieter way to arrive.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p data-reveal className="max-w-[28rem] text-lichen">
              Morning light, garden air, and time that doesn&apos;t rush you.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Large primary frame - outer sitting / building */}
          <figure data-image-reveal className="overflow-hidden border border-hairline lg:col-span-7">
            <div className="overflow-hidden">
              <img
                data-philo-primary-img
                src={primary.src}
                alt={primary.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover md:[will-change:transform] sm:aspect-[5/4]"
              />
            </div>
            <figcaption className="flex items-baseline justify-between gap-4 border-t border-hairline bg-limestone/50 px-4 py-3 font-sans text-[0.72rem] tracking-[0.04em] text-lichen">
              <span>Kuilapalayam, Pondicherry</span>
              <span className="tabular-nums">01 / 02</span>
            </figcaption>
          </figure>

          <div className="flex flex-col gap-10 lg:col-span-4 lg:col-start-9 lg:pt-24">
            {/* Overlapping counter-parallax balcony detail */}
            <figure data-philo-detail data-image-reveal className="overflow-hidden border border-hairline lg:-ml-20 xl:-ml-28">
              <div className="overflow-hidden">
                <img
                  src={detail.src}
                  alt={detail.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <figcaption className="flex items-baseline justify-between gap-4 border-t border-hairline bg-limestone/50 px-4 py-3 font-sans text-[0.72rem] tracking-[0.04em] text-lichen">
                <span>The balcony</span>
                <span className="tabular-nums">02 / 02</span>
              </figcaption>
            </figure>

            <div className="border-t border-hairline pt-6">
              <p
                data-philo-quote
                className="max-w-[22rem] font-display text-[clamp(1.6rem,2.6vw,2.5rem)] leading-[1.15] tracking-[-0.02em] text-banyan"
              >
                &ldquo;Close to the Matrimandir, closer still to the sound of the garden.&rdquo;
              </p>
              <p className="mt-5 font-sans text-[0.7rem] uppercase tracking-[0.16em] tabular-nums text-lichen">
                Matrimandir 2.6 km <span className="mx-2 text-banyan/25">·</span> Serenity 3.93 km <span className="mx-2 text-banyan/25">·</span> White Town 6.8 km
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

