import { ArrowUpRight } from 'lucide-react'
import { photo } from '../data/curatedImages'
import { address, checkInTime, checkOutTime } from '../data/propertyData'
import { routes } from '../data/site'
import { TransitionLink } from './TransitionLink'

export function ReserveSection() {
  const image = photo(25)

  return (
    <section id="reserve" className="bg-banyan py-section text-limestone">
      <div className="editorial-container">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="micro-label text-limestone/60">Reserve</p>
            <h2
              data-reveal
              className="mt-6 max-w-[13ch] text-display-2 text-limestone"
            >
              Begin with a slow morning.
            </h2>
            <p data-reveal className="mt-6 max-w-lg text-limestone/70">
              A private balcony, coffee from the garden house, and a day with nowhere
              urgent to be. Check availability for your dates.
            </p>

            <div data-reveal className="mt-9 flex flex-wrap items-center gap-6">
              <TransitionLink
                to={routes.reserve}
                className="inline-flex items-center gap-2 bg-limestone px-5 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-banyan transition-colors duration-500 ease-serenity hover:bg-terracotta-ink hover:text-limestone"
              >
                Check availability
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </TransitionLink>
              <TransitionLink
                to={routes.gallery}
                className="group inline-flex items-center gap-2 text-sm text-limestone/80 transition-colors hover:text-limestone"
              >
                <span className="border-b border-limestone/25 pb-1 transition-colors group-hover:border-limestone">
                  See the photographs
                </span>
                <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </TransitionLink>
            </div>

            <div className="mt-12 grid gap-8 border-t border-limestone/15 pt-6 sm:grid-cols-2">
              <div>
                <p className="micro-label text-limestone/60">Check-in</p>
              <p className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-limestone">
                From {checkInTime}
              </p>
              </div>
              <div>
                <p className="micro-label text-limestone/60">Check-out</p>
              <p className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-limestone">
                Until {checkOutTime}
              </p>
              </div>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-limestone/60">
              24-hour front desk & concierge · Airport transfers on request ·
              Pet-friendly stays on request
            </p>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <figure data-image-reveal>
              <div className="overflow-hidden border border-limestone/15">
                <img
                  src={image.src}
                  alt={image.alt}
                  className="aspect-[4/5] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="micro-label mt-3 text-limestone/60">
                The property · Auroville
              </figcaption>
            </figure>

            <address className="mt-8 border-t border-limestone/15 pt-6 text-sm not-italic leading-relaxed text-limestone/60">
              {address.line1}
              <br />
              {address.locality}
              <br />
              {address.region} {address.postalCode}
            </address>
          </div>
        </div>
      </div>
    </section>
  )
}
