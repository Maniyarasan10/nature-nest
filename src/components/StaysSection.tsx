import { ArrowUpRight } from 'lucide-react'
import { balconyImages, doubleRoomImages, familySuiteImages, kingRoomImages } from '../data/propertyImages'
import { rooms } from '../data/propertyData'
import type { PropertyImage } from '../data/propertyImages'
import { TransitionLink } from './TransitionLink'

const roomImages: Record<string, PropertyImage | undefined> = {
  'double-room': doubleRoomImages[0],
  'king-room-with-balcony': kingRoomImages[0] ?? balconyImages[0],
  'family-suite': familySuiteImages[0],
}

export function StaysSection() {
  return (
    <section className="py-section" aria-labelledby="stays-heading">
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="micro-label text-terracotta-ink">The stays</p>
            <h2
              id="stays-heading"
              data-reveal
              className="mt-6 max-w-[10ch] text-display-2 text-banyan"
            >
              Three ways to settle in.
            </h2>
          </div>
          <TransitionLink
            to="/suites"
            label="Suites"
            data-reveal
            className="inline-flex items-center gap-2 font-sans text-[0.72rem] font-medium uppercase tracking-[0.18em] text-terracotta-ink transition-colors duration-300 hover:text-banyan"
          >
            View all suites
            <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </TransitionLink>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-3 lg:gap-8">
          {rooms.map((room, index) => {
            const image = roomImages[room.id] ?? doubleRoomImages[0]
            return (
              <TransitionLink
                key={room.id}
                to={`/suites#${room.id}`}
                label="Suites"
                className="group block"
              >
                <figure data-image-reveal className="overflow-hidden">
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-[1.4s] ease-serenity group-hover:scale-[1.02]"
                  />
                </figure>
                <div className="mt-5 flex items-start justify-between gap-4 border-t border-hairline pt-4">
                  <div>
                    <p className="micro-label text-lichen">
                      {String(index + 1).padStart(2, '0')} / {room.view}
                    </p>
                    <h3 className="mt-2 font-display text-[1.75rem] leading-tight tracking-[-0.02em] text-banyan">
                      {room.name}
                    </h3>
                    <p className="mt-2 font-sans text-[0.78rem] tabular-nums text-lichen">
                      {room.sizeSqft} sq. ft. · {room.maxGuests}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.2}
                    className="mt-1 shrink-0 text-lichen transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-terracotta"
                    aria-hidden="true"
                  />
                </div>
              </TransitionLink>
            )
          })}
        </div>
      </div>
    </section>
  )
}
