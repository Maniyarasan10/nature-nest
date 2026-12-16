import { ArrowDownRight } from 'lucide-react'
import { routes } from '../data/site'
import type { PropertyImage } from '../data/propertyImages'
import { TransitionLink } from './TransitionLink'

type PageHeroProps = {
  index?: string
  eyebrow?: string
  kicker?: string
  title: React.ReactNode
  intro?: string
  lede?: string
  note: string
  meta?: readonly string[]
  image: PropertyImage
  imageCaption?: string
  align?: 'left' | 'center'
}

import type React from 'react'

export function PageHero({
  index = '01',
  eyebrow,
  kicker,
  title,
  intro,
  lede,
  note,
  meta = [],
  image,
  imageCaption,
  align = 'left',
}: PageHeroProps) {
  const label = eyebrow ?? kicker ?? 'Nature Nest In'
  const body = intro ?? lede ?? ''
  const caption = imageCaption ?? note
  return (
    <section className="relative overflow-hidden border-b border-hairline bg-limestone pb-14 pt-28 lg:pb-20 lg:pt-32">
      <div className="editorial-container">
        <nav aria-label="Breadcrumb" className="flex items-center gap-3">
          <TransitionLink to={routes.home} className="micro-label text-lichen transition-colors duration-500 hover:text-terracotta-ink">
            Nature Nest In
          </TransitionLink>
          <span aria-hidden="true" className="h-px w-6 bg-hairline" />
          <span className="micro-label text-terracotta-ink">{label}</span>
          <span className="micro-label ml-auto tabular-nums text-lichen/70">{index} / 05</span>
        </nav>

        <div className={`mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-8 ${align === 'center' ? 'text-center' : ''}`}>
          <div className={align === 'center' ? 'lg:col-span-8 lg:col-start-3' : 'lg:col-span-7'}>
            <p className="micro-label text-terracotta-ink">{label}</p>
            <h1 className={`mt-5 text-display-1 text-banyan ${align === 'center' ? 'mx-auto max-w-[14ch]' : 'max-w-[12ch]'}`}>
              {title}
            </h1>
          </div>

          <div className={align === 'center' ? 'lg:col-span-6 lg:col-start-4' : 'lg:col-span-4 lg:col-start-9 lg:pt-3'}>
            {body && <p className="text-lede text-banyan">{body}</p>}
            {note && <p className="mt-5 text-sm leading-relaxed text-lichen">{note}</p>}

            {meta.length > 0 && (
              <dl className="mt-8 border-t border-hairline text-left">
                {meta.map((item) => (
                  <div key={item} className="flex items-center justify-between gap-5 border-b border-hairline py-3">
                    <dt className="micro-label text-lichen/70">At a glance</dt>
                    <dd className="font-sans text-sm tabular-nums text-banyan">{item}</dd>
                  </div>
                ))}
              </dl>
            )}

            <TransitionLink to={routes.reserve} label="Reserve" className="group mt-7 inline-flex items-center gap-2 text-sm text-banyan">
              <span className="border-b border-hairline pb-1 transition-colors duration-500 group-hover:border-banyan">Speak with the house</span>
              <ArrowDownRight size={15} strokeWidth={1.5} aria-hidden="true" className="text-terracotta transition-transform duration-500 ease-serenity group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </TransitionLink>
          </div>
        </div>

        <figure data-image-reveal className="mt-14 lg:mt-20">
          <div className="relative overflow-hidden border border-hairline">
            <img src={image.src} alt={image.alt} className="aspect-[16/9] w-full object-cover sm:aspect-[16/7]" loading="eager" decoding="async" />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-linear-to-t from-banyan/75 via-banyan/10 to-transparent p-5 pt-20 text-limestone sm:flex-row sm:items-end sm:justify-between sm:p-7 sm:pt-24">
              <span className="micro-label">{caption}</span>
              <span className="micro-label text-limestone/65">Auroville · Tamil Nadu</span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  )
}



