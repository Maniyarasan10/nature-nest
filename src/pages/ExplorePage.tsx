import { PageHero } from '../components/PageHero'
import { InteractiveLocationMap } from '../components/InteractiveLocationMap'
import { LocalVignette } from '../components/LocalVignette'
import { LocationSection } from '../components/LocationSection'
import { GroundsAndExperiences } from '../components/GroundsAndExperiences'
import { ReserveSection } from '../components/ReserveSection'
import { outerSittingImages } from '../data/propertyImages'

export function ExplorePage() {
  const image = outerSittingImages[0]
  return (
    <>
      <PageHero
        kicker="Auroville & Pondicherry"
        title={
          <>
            The neighbourhood,
            <br />
            <span className="italic">unfolded.</span>
          </>
        }
        lede="Red-earth lanes, a golden dome in the trees, the Bay of Bengal at dawn. Nature Nest In sits at the quiet edge of it all - close enough to wander, far enough to rest."
        image={image}
        note="Kuilapalayam, Tamil Nadu"
      />
      <LocationSection />
      <InteractiveLocationMap />
      <GroundsAndExperiences />
      <LocalVignette id="matrimandir" className="mx-auto my-16 block w-full max-w-[240px] opacity-70" />
      <ReserveSection />
    </>
  )
}


