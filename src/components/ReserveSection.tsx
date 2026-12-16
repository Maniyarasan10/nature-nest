import { ArrowUpRight } from 'lucide-react'
import { balconyImages, outerSittingImages } from '../data/propertyImages'
import { TransitionLink } from './TransitionLink'

export function ReserveSection() {
  const image = outerSittingImages[1] ?? balconyImages[0] ?? outerSittingImages[0]

  return (
    <section className="bg-travertine py-section" aria-labelledby="reserve-cta-heading">
      <div className="editorial-container">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <figure data-image-reveal className="overflow-hidden lg:col-span-7">
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover"
            />
          </figure>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="micro-label text-terracotta-ink">Reserve</p>
            <h2
              id="reserve-cta-heading"
              data-reveal
              className="mt-6 max-w-[10ch] text-display-2 text-banyan"
            >
              Come, slow down.
            </h2>
            <p data-reveal className="mt-6 text-lichen">
              A small sanctuary near Auroville. Reach out directly — we keep it personal.
            </p>
            <TransitionLink
              to="/reserve"
              label="Reserve"
              data-reveal
              className="mt-8 inline-flex items-center gap-3 border-b border-banyan/30 pb-2 font-sans text-[0.72rem] font-medium uppercase tracking-[0.18em] text-banyan transition-colors duration-300 hover:border-terracotta hover:text-terracotta"
            >
              Reserve a stay
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </TransitionLink>
          </div>
        </div>
      </div>
    </section>
  )
}



