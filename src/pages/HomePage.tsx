import { Hero } from '../components/Hero'
import { StorySection } from '../components/StorySection'
import { PhilosophySection } from '../components/PhilosophySection'
import { ContinuousRoomStream } from '../components/ContinuousRoomStream'
import { DayCycleSection } from '../components/DayCycleSection'
import { AmenitiesSection } from '../components/AmenitiesSection'
import { GroundsAndExperiences } from '../components/GroundsAndExperiences'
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
      <ContinuousRoomStream />
      <AmenitiesSection />
      <DayCycleSection />
      <GroundsAndExperiences />
      <InteractiveLocationMap />
      <ReserveSection />
    </>
  )
}
