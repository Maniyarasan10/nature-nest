import { ArrowUpRight } from 'lucide-react'
import { estimateNote } from '../data/bookingData'
import { photo, photoByAlt } from '../data/curatedImages'
import { rooms } from '../data/propertyData'
import type { PropertyImage } from '../data/propertyImages'
import { routes } from '../data/site'
import { formatInr, nightlyEstimateForRoom } from '../lib/booking'
import { TransitionLink } from './TransitionLink'

const roomImages: Record<string, PropertyImage> = {
  'double-room': photo(1),
  'king-room-with-balcony': photoByAlt(/king room with balcony/i),
  'family-suite': photoByAlt(/room with two beds/i),
}

const roomCopy: Record<string, string> = {
  'double-room':
    'A calm, generous room with a nature view, a private balcony, and a dining nook for slow breakfasts.',
  'king-room-with-balcony':
    'A garden-facing room with a private balcony or terrace, a kitchenette, and a dining table for two.',
  'family-suite':
    'An expansive suite with a king bed and full bedding, a private lounge, and room for five to six guests.',
}

type StaysSectionProps = {
  showIntro?: boolean
  showRates?: boolean
}

export function StaysSection({
  showIntro = true,
  showRates = false,
}: StaysSectionProps) {
  return (
    <section id="stay" className="py-section">
      <div className="editorial-container">
        {showIntro ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="micro-label text-terracotta-ink">The stays</p>
              <h2 data-reveal className="mt-6 max-w-[12ch] text-display-2 text-banyan">
                Three ways to settle in.
              </h2>
            </div>
            <p data-reveal className="max-w-md text-lichen lg:col-span-5 lg:col-start-8 lg:pt-14">
              Each stay opens to the garden and the weather. Choose a nature-facing
              double, a balcony king, or a family suite with room to spread out.
            </p>
          </div>
        ) : null}

        <div className={showIntro ? 'mt-16' : ''}>
          {rooms.map((room, index) => {
            const image = roomImages[room.id]
            const reversed = index % 2 === 1
            const number = String(index + 1).padStart(2, '0')

            return (
              <article
                key={room.id}
                className="grid gap-8 border-t border-hairline py-12 lg:grid-cols-12 lg:gap-8 lg:py-16"
              >
                <figure
                  data-image-reveal
                  className={`overflow-hidden hairline lg:col-span-6 ${
                    reversed ? 'lg:order-2 lg:col-start-7' : ''
                  }`}
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </figure>

                <div
                  className={`flex flex-col justify-between lg:col-span-5 ${
                    reversed ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-8'
                  }`}
                >
                  <div data-reveal>
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="micro-label tabular-nums text-terracotta-ink">{number}</p>
                      <p className="micro-label text-lichen">{room.view}</p>
                    </div>

                    <h3 className="mt-5 text-title text-banyan">{room.name}</h3>
                    <p className="mt-4 max-w-md text-lichen">{roomCopy[room.id]}</p>

                    <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 text-sm text-lichen sm:grid-cols-2">
                      {room.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-terracotta" />
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex flex-wrap items-end justify-between gap-5 border-t border-hairline pt-5">
                    <dl className="flex flex-wrap gap-x-8 gap-y-4">
                      <div>
                        <dt className="micro-label text-lichen">Size</dt>
                        <dd className="mt-1.5 font-sans text-sm tabular-nums text-banyan">
                          {room.sizeSqm} m² · {room.sizeSqft.toLocaleString()} sq ft
                        </dd>
                      </div>
                      <div>
                        <dt className="micro-label text-lichen">Guests</dt>
                        <dd className="mt-1.5 font-sans text-sm tabular-nums text-banyan">{room.maxGuests}</dd>
                      </div>
                      {showRates ? (
                        <div>
                          <dt className="micro-label text-lichen">From</dt>
                          <dd className="mt-1.5 font-sans text-sm tabular-nums text-banyan">
                            {formatInr(nightlyEstimateForRoom(room.id))} / night
                          </dd>
                        </div>
                      ) : null}
                    </dl>

                    <TransitionLink
                      to={`${routes.reserve}?room=${room.id}`}
                      className="group inline-flex items-center gap-2 text-sm text-banyan"
                    >
                      <span className="border-b border-hairline pb-1 transition-colors duration-500 group-hover:border-banyan">
                        Reserve this room
                      </span>
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </TransitionLink>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center">
          <p className="max-w-xl text-sm text-lichen">
            {showRates
              ? estimateNote
              : 'All stays include free Wi-Fi and access to the garden, outdoor fireplace, and artisanal coffee house.'}
          </p>
          <TransitionLink
            to={routes.reserve}
            className="inline-flex items-center gap-2 text-sm text-terracotta-ink"
          >
            Compare dates
            <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </TransitionLink>
        </div>
      </div>
    </section>
  )
}
