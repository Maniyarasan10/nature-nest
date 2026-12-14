import { Clock, MapPin } from 'lucide-react'
import { photo } from '../data/curatedImages'
import {
  address,
  checkInTime,
  checkOutTime,
  proximities,
} from '../data/propertyData'

export function LocationSection() {
  const view = photo(16)
  const entrance = photo(3)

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
              Kuilapalayam sits at the quiet edge of Auroville—close enough for a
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

            <div className="mt-8">
              <p className="micro-label text-lichen">From the gate</p>
              <ul className="mt-4">
                {proximities.map((proximity) => (
                  <li
                    key={proximity.name}
                    className="flex items-baseline justify-between gap-6 border-t border-hairline py-3 last:border-b"
                  >
                    <span className="text-sm text-banyan">{proximity.name}</span>
                    <span className="micro-label shrink-0 tabular-nums text-lichen">
                      {proximity.distanceKm} km
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p data-reveal className="mt-6 max-w-md text-sm leading-relaxed text-lichen">
              Puducherry Airport is 2.79 km away; airport transfers can be arranged
              with the front desk.
            </p>
          </div>

          <div className="relative lg:col-span-6 lg:col-start-7">
            <figure data-image-reveal>
              <div className="relative overflow-hidden hairline">
                <img
                  src={view.src}
                  alt={view.alt}
                  className="aspect-[4/5] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div
                  data-image-reveal
                  className="absolute bottom-4 left-4 hidden w-28 overflow-hidden border border-limestone/50 lg:block xl:w-36"
                >
                  <img
                    src={entrance.src}
                    alt={entrance.alt}
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
              <figcaption className="micro-label mt-3 flex items-center justify-between gap-4 text-lichen">
                <span>Auroville · Tamil Nadu</span>
                <span>605101</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
