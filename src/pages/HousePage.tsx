import { PageHero } from '../components/PageHero'
import { HouseMoments } from '../components/HouseMoments'
import { AmenitiesSection } from '../components/AmenitiesSection'
import { DayCycleSection } from '../components/DayCycleSection'
import { GroundsAndExperiences } from '../components/GroundsAndExperiences'
import { InteractiveLocationMap } from '../components/InteractiveLocationMap'
import { ReserveSection } from '../components/ReserveSection'
import { buildingImages } from '../data/propertyImages'

export function HousePage() {
  const image = buildingImages[1] ?? buildingImages[0]
  return (
    <>
      <PageHero
        kicker="The house & grounds"
        title={
          <>
            Every corner,
            <br />
            <span className="italic">in its own light.</span>
          </>
        }
        lede="A walk through the rooms, the garden, the balconies, and the firelit evenings - the property as it is, unhurried and un-staged."
        image={image}
        note="Nature Nest In, Kuilapalayam - Auroville"
      />
      <HouseMoments />
      <AmenitiesSection />
      <DayCycleSection />
      <GroundsAndExperiences />
      <InteractiveLocationMap />
      <ReserveSection />
    </>
  )
}
