import { PageHero } from '../components/PageHero'
import { ContinuousRoomStream } from '../components/ContinuousRoomStream'
import { AmenitiesSection } from '../components/AmenitiesSection'
import { ReserveSection } from '../components/ReserveSection'
import { familySuiteImages, kingRoomImages } from '../data/propertyImages'

export function SuitesPage() {
  const image = kingRoomImages[0] ?? familySuiteImages[0]
  return (
    <>
      <PageHero
        kicker="The suites"
        title={
          <>
            Rooms that
            <br />
            <span className="italic">breathe.</span>
          </>
        }
        lede="Three considered stays, each with its own light, garden view, and quiet rhythm. Made for slow mornings and unhurried nights in Auroville."
        image={image}
        note="2 – 3 signature rooms"
        align="left"
      />
      <ContinuousRoomStream />
      <AmenitiesSection />
      <ReserveSection />
    </>
  )
}
