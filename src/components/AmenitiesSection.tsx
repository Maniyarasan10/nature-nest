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
import { balconyImages, campfireImages, outerSittingImages } from '../data/propertyImages'
import { amenities } from '../data/propertyData'

const icons = [Leaf, Flame, Coffee, UtensilsCrossed, Car, Plane, Bike, PawPrint, BellRing]

export function AmenitiesSection() {
  const garden = outerSittingImages[2] ?? outerSittingImages[0]
  const fireplace = campfireImages[0] ?? outerSittingImages[1]
  const balcony = balconyImages[1] ?? balconyImages[0] ?? outerSittingImages[0]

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
                  <li key={amenity} data-reveal className="flex items-center gap-4 border-t border-hairline py-4 last:border-b">
                    <Icon size={18} strokeWidth={1.5} className="shrink-0 text-terracotta" aria-hidden="true" />
                    <span className="text-sm text-banyan">{amenity}</span>
                    <span className="micro-label ml-auto tabular-nums text-lichen">{number}</span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <figure data-image-reveal className="overflow-hidden border border-hairline sm:row-span-2">
              <img src={garden.src} alt={garden.alt} loading="lazy" decoding="async" className="aspect-[4/5] h-full w-full object-cover object-center sm:aspect-auto" />
              <figcaption className="border-t border-hairline bg-limestone/50 px-4 py-3 font-sans text-[0.72rem] tracking-[0.04em] text-lichen">Garden seating</figcaption>
            </figure>
            <figure data-image-reveal className="overflow-hidden border border-hairline">
              <img src={fireplace.src} alt={fireplace.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover object-center" />
              <figcaption className="border-t border-hairline bg-limestone/50 px-4 py-3 font-sans text-[0.72rem] tracking-[0.04em] text-lichen">Outdoor fireplace</figcaption>
            </figure>
            <figure data-image-reveal className="overflow-hidden border border-hairline">
              <img src={balcony.src} alt={balcony.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover object-center" />
              <figcaption className="border-t border-hairline bg-limestone/50 px-4 py-3 font-sans text-[0.72rem] tracking-[0.04em] text-lichen">Private balcony</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
