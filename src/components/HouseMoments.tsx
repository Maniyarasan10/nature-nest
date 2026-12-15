import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { balconyImages, buildingImages, campfireImages, outerSittingImages } from '../data/propertyImages'
import type { PropertyImage } from '../data/propertyImages'

gsap.registerPlugin(ScrollTrigger)

type Moment = {
  kicker: string
  title: string
  note: string
  image: PropertyImage
  aspect: string
}

const moments: Moment[] = [
  {
    kicker: 'The approach',
    title: 'A house held by trees.',
    note: 'The building sits back from the lane, wrapped in green and the hush of Kuilapalayam.',
    image: buildingImages[0] ?? buildingImages[1],
    aspect: 'aspect-[16/10] sm:aspect-[16/9]',
  },
  {
    kicker: 'Garden mornings',
    title: 'Coffee, unhurried.',
    note: 'Outdoor seating under the banyan - where the day begins without an agenda.',
    image: outerSittingImages[0],
    aspect: 'aspect-[4/5] sm:aspect-[4/3]',
  },
  {
    kicker: 'Balcony quiet',
    title: 'A private edge of green.',
    note: 'Every stay opens to air, light, and the slow movement of leaves.',
    image: balconyImages[2] ?? balconyImages[1] ?? balconyImages[0],
    aspect: 'aspect-[4/5]',
  },
  {
    kicker: 'After dark',
    title: 'The fire is lit.',
    note: 'Stone, ember, and a sky full of stars - the campfire lounge at Nature Nest In.',
    image: campfireImages[1] ?? campfireImages[0],
    aspect: 'aspect-[4/3] sm:aspect-[16/10]',
  },
]

export function HouseMoments() {
  const scope = useRef<HTMLElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    const blocks = gsap.utils.toArray<HTMLElement>('[data-moment]')

    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px) and (pointer: fine)', () => {
      blocks.forEach((block) => {
        const img = block.querySelector<HTMLElement>('[data-moment-img]')
        const copy = block.querySelectorAll<HTMLElement>('[data-moment-copy]')
        if (img) {
          gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', force3D: true, scrollTrigger: { trigger: block, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } })
          gsap.fromTo(img, { clipPath: 'inset(8% 0 8% 0)', scale: 1.04 }, { clipPath: 'inset(0% 0 0% 0)', scale: 1, duration: 1.4, ease: 'power3.out', force3D: true, scrollTrigger: { trigger: block, start: 'top 82%', once: true } })
        }
        if (copy.length) gsap.fromTo(copy, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: block, start: 'top 80%', once: true } })
      })
    })

    mm.add('(prefers-reduced-motion: no-preference) and ((max-width: 767px) or (pointer: coarse))', () => {
      blocks.forEach((block) => {
        const img = block.querySelector<HTMLElement>('[data-moment-img]')
        const copy = block.querySelectorAll<HTMLElement>('[data-moment-copy]')
        if (img) gsap.fromTo(img, { autoAlpha: 0.92 }, { autoAlpha: 1, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: block, start: 'top 88%', once: true } })
        if (copy.length) gsap.fromTo(copy, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.05, ease: 'power2.out', scrollTrigger: { trigger: block, start: 'top 85%', once: true } })
      })
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set('[data-moment-img],[data-moment-copy]', { clearProps: 'all', autoAlpha: 1, y: 0 })
    })
    return () => mm.revert()
  }, { scope })

  return (
    <section ref={scope} className="bg-travertine py-section" aria-labelledby="moments-heading">
      <div className="editorial-container">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="micro-label text-terracotta-ink">Moments around the house</p>
            <h2 id="moments-heading" data-reveal className="mt-6 max-w-[12ch] text-display-2 text-banyan">The property, in its own time.</h2>
          </div>
          <p data-reveal className="max-w-md text-lichen lg:col-span-4 lg:col-start-9">
            Not a catalogue - just the places you end up lingering. The garden, the balcony, the fire, the quiet.
          </p>
        </div>
      </div>

      <div className="editorial-container mt-16 space-y-16 lg:space-y-24">
        {moments.map((m, i) => {
          const flip = i % 2 === 1
          return (
            <article key={m.kicker} data-moment className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-8">
              <figure className={`overflow-hidden border border-hairline ${flip ? 'lg:col-span-7 lg:col-start-6' : 'lg:col-span-7'}`}>
                <div className="overflow-hidden">
                  <img
                    data-moment-img
                    src={m.image.src}
                    alt={m.image.alt}
                    loading="lazy"
                    decoding="async"
                    className={`${m.aspect} w-full object-cover object-center md:[will-change:transform]`}
                  />
                </div>
              </figure>
              <div className={`${flip ? 'lg:col-span-4 lg:col-start-1 lg:row-start-1' : 'lg:col-span-4 lg:col-start-9'} lg:pb-6`}>
                <p data-moment-copy className="micro-label text-terracotta-ink">{m.kicker}</p>
                <h3 data-moment-copy className="mt-4 font-display text-[clamp(1.8rem,3vw,3rem)] leading-[1.05] tracking-[-0.02em] text-banyan">{m.title}</h3>
                <p data-moment-copy className="mt-5 max-w-[30rem] text-lichen">{m.note}</p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
