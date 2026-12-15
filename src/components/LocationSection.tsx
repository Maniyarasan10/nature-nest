import { Clock, MapPin } from 'lucide-react'
import { buildingImages, outerSittingImages } from '../data/propertyImages'
import {
  address,
  checkInTime,
  checkOutTime,
  proximities,
} from '../data/propertyData'

export function LocationSection() {
  const view = outerSittingImages[1] ?? outerSittingImages[0] ?? buildingImages[0]
  const entrance = buildingImages[0] ?? outerSittingImages[0]

  return (
    <section id="location" className="bg-travertine py-section">
      <div className="editorial-container">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="micro-label text-terracotta-ink">The location</p>
            <h2 data-reveal className="mt-6 max-w-[14ch] text-display-2 text-banyan">
              Near Abri, between the Matrimandir and the sea.
            </h2>
            <p data-reveal className="mt-6 max-w-md text-lichen">
              Kuilapalayam sits at the quiet edge of Auroville-close enough for a
              morning at Matrimandir, far enough for birdsong at night.
            </p>

            <div className="mt-8 border-t border-hairline pt-6">
              <p className="micro-label text-lichen">Address</p>
              <address className="mt-3 flex gap-3 not-italic text-banyan">
                <MapPin
                  size={17}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <span className="text-sm leading-relaxed">
                  {address.line1}
                  <br />
                  {address.locality}
                  <br />
                  {address.region} {address.postalCode}
                </span>
              </address>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-6 border-t border-hairline pt-6">
              <div>
                <p className="micro-label flex items-center gap-2 text-lichen">
                  <Clock size={13} strokeWidth={1.5} aria-hidden="true" />
                  Check-in
                </p>
                <p className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
                  From {checkInTime}
                </p>
              </div>
              <div>
                <p className="micro-label flex items-center gap-2 text-lichen">
                  <Clock size={13} strokeWidth={1.5} aria-hidden="true" />
                  Check-out
                </p>
                <p className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
                  Until {checkOutTime}
                </p>
              </div>
            </div>

            <ul className="mt-8 border-t border-hairline">
              {proximities.map((place) => (
                <li
                  key={place.name}
                  className="flex items-baseline justify-between gap-4 border-b border-hairline py-3 text-sm"
                >
                  <span className="text-lichen">{place.name}</span>
                  <span className="shrink-0 font-sans font-medium tabular-nums text-banyan">
                    {place.distanceKm.toLocaleString()} km
                  </span>
                </li>
              ))}
            </ul>

            <a
              href="https://www.google.com/maps/search/?api=1&query=Nature+Nest+In+Auroville+Pondicherry"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 font-sans text-[0.72rem] font-medium uppercase tracking-[0.18em] text-terracotta-ink transition-colors duration-300 hover:text-banyan"
            >
              <MapPin size={14} strokeWidth={1.5} aria-hidden="true" />
              Open in Maps
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <figure data-image-reveal className="overflow-hidden sm:col-span-2">
              <img
                src={view.src}
                alt={view.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </figure>
            <figure data-image-reveal className="overflow-hidden sm:col-span-2 sm:max-w-[55%]">
              <img
                src={entrance.src}
                alt={entrance.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
