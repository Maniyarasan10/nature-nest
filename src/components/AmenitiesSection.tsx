import {
  BellRing,
  Bike,
  Car,
  Coffee,
  Flame,
  Leaf,
  PawPrint,
  Plane,
  UtensilsCrossed,
} from 'lucide-react'
import { photo, photoByAlt } from '../data/curatedImages'
import { amenities } from '../data/propertyData'

const icons = [Leaf, Flame, Coffee, UtensilsCrossed, Car, Plane, Bike, PawPrint, BellRing]

export function AmenitiesSection() {
  const publicAreas = photoByAlt(/blue and red door/i)
  const fireplace = photo(20)
  const balcony = photoByAlt(/green flooring/i)

  return (
    <section id="amenities" className="py-section">
      <div className="editorial-container">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="micro-label text-terracotta-ink">The everyday</p>
            <h2 data-reveal className="mt-6 max-w-[13ch] text-display-2 text-banyan">
              Everything, without the noise.
            </h2>
          </div>
          <p data-reveal className="max-w-md text-lichen lg:col-span-5 lg:col-start-8 lg:pt-14">
            The rituals are simple: coffee in the garden, a book on the balcony, a fire
            after dark. The rest is quietly taken care of.
          </p>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <ul>
              {amenities.map((amenity, index) => {
                const Icon = icons[index] ?? Leaf
                const number = String(index + 1).padStart(2, '0')

                return (
                  <li
                    key={amenity}
                    data-reveal
                    className="flex items-center gap-4 border-t border-hairline py-4 last:border-b"
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.5}
                      className="shrink-0 text-terracotta"
                      aria-hidden="true"
                    />
                    <span className="text-sm text-banyan">{amenity}</span>
                    <span className="micro-label ml-auto tabular-nums text-lichen">{number}</span>
                  </li>
                )
              })}
            </ul>

            <p data-reveal className="mt-6 max-w-md text-sm leading-relaxed text-lichen">
              Pet-friendly stays are available on request. Airport transfers, car
              hire, and bicycles can be arranged at the 24-hour front desk.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:col-start-8">
            <figure data-image-reveal className="col-span-2">
              <div className="overflow-hidden hairline">
                <img
                  src={publicAreas.src}
                  alt={publicAreas.alt}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="micro-label mt-3 text-lichen">The garden</figcaption>
            </figure>

            <figure data-image-reveal>
              <div className="overflow-hidden hairline">
                <img
                  src={fireplace.src}
                  alt={fireplace.alt}
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="micro-label mt-3 text-lichen">The fireplace</figcaption>
            </figure>

            <figure data-image-reveal>
              <div className="overflow-hidden hairline">
                <img
                  src={balcony.src}
                  alt={balcony.alt}
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="micro-label mt-3 text-lichen">The balcony</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}

