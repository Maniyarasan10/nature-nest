import { Hero } from '../components/Hero'
import { StorySection } from '../components/StorySection'
import { PhilosophySection } from '../components/PhilosophySection'
import { RoomsShowcase } from '../components/RoomsShowcase'
import { GalleryMasonry } from '../components/GalleryMasonry'
import { DayCycleSection } from '../components/DayCycleSection'
import { AmenitiesSection } from '../components/AmenitiesSection'
import { NeighbourhoodIndex } from '../components/NeighbourhoodIndex'
import { InteractiveLocationMap } from '../components/InteractiveLocationMap'
import { ReserveSection } from '../components/ReserveSection'

type HomePageProps = {
  start: boolean
}

export function HomePage({ start }: HomePageProps) {
  return (
    <>
      <Hero start={start} />
      <StorySection />
      <PhilosophySection />
      <RoomsShowcase />
      <GalleryMasonry />
      <DayCycleSection />
      <AmenitiesSection />
      <NeighbourhoodIndex />
      <InteractiveLocationMap />
      <ReserveSection />
    </>
  )
}
