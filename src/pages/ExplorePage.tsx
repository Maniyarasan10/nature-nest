import { ArrowUpRight, MapPin } from 'lucide-react'
import { InteractiveLocationMap } from '../components/InteractiveLocationMap'
import { NeighbourhoodIndex } from '../components/NeighbourhoodIndex'
import { PageHero } from '../components/PageHero'
import { ReserveSection } from '../components/ReserveSection'
import { TransitionLink } from '../components/TransitionLink'
import { photo } from '../data/curatedImages'
import { address, proximities } from '../data/propertyData'
import { routes } from '../data/site'

export function ExplorePage() {
  const image = photo(25)

  return (
    <>
      <PageHero
        index="03"
        eyebrow="Auroville Guide"
        title="A quiet base, with the coast in reach."
        intro="A field guide to the land around Kuilapalayam, from the first light on the Matrimandir to the last walk on the promenade."
        note="The house sits near Abri, with bicycles, cars, and airport transfers arranged at the 24-hour front desk."
        meta={['2.6 km Matrimandir', '3.93 km Serenity Beach', '2.79 km PNY Airport', '6.8 km White Town']}
        image={image}
        imageCaption="The property · Kuilapalayam, Auroville"
      />

      <section className="border-b border-hairline bg-travertine py-section">
        <div className="editorial-container">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            <p className="micro-label text-terracotta-ink lg:col-span-2">
              Distances
            </p>
            <div className="lg:col-span-6 lg:col-start-3">
              <h2 className="max-w-[14ch] text-display-2 text-banyan">
                The land around the house.
              </h2>
              <p className="mt-6 max-w-lg text-sm leading-relaxed text-lichen">
                Distances are measured from the gate. The ride west to Auroville is
                quietest at first light; the coast is best before breakfast or as the
                day begins to soften.
              </p>
            </div>

            <div className="lg:col-span-3 lg:col-start-10">
              <p className="micro-label flex items-center gap-2 text-lichen">
                <MapPin size={13} strokeWidth={1.5} aria-hidden="true" />
                The address
              </p>
              <address className="mt-4 text-sm not-italic leading-relaxed text-banyan">
                {address.line1}
                <br />
                {address.locality}, {address.region} {address.postalCode}
              </address>
              <TransitionLink
                to={routes.reserve}
                className="group mt-6 inline-flex items-center gap-2 text-sm text-banyan"
              >
                <span className="border-b border-hairline pb-1 transition-colors duration-500 group-hover:border-banyan">
                  Plan your stay
                </span>
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-terracotta transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </TransitionLink>
            </div>
          </div>

          <ol className="mt-14 border-t border-hairline">
            {proximities.map((proximity, index) => (
              <li
                key={proximity.name}
                className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-hairline py-5 sm:gap-6"
              >
                <span className="micro-label tabular-nums text-lichen/65">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-display text-[clamp(1.35rem,2.3vw,2rem)] leading-none text-banyan">
                  {proximity.name}
                </span>
                <span className="font-sans text-base font-medium leading-none tabular-nums text-terracotta-ink">
                  {proximity.distanceKm} km
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <NeighbourhoodIndex />
      <InteractiveLocationMap />
      <ReserveSection />
    </>
  )
}
