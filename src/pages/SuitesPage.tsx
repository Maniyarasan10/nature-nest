import { AmenitiesSection } from '../components/AmenitiesSection'
import { PageHero } from '../components/PageHero'
import { ReserveSection } from '../components/ReserveSection'
import { StaysSection } from '../components/StaysSection'
import { photoByAlt } from '../data/curatedImages'

export function SuitesPage() {
  const image = photoByAlt(/king room with balcony/i)

  return (
    <>
      <PageHero
        index="02"
        eyebrow="Suites & Rates"
        title="Three rooms, each opening to the garden."
        intro="Choose a nature-facing double, a balcony king, or a family suite with room to spread out."
        note="Every stay is 60 m² or larger, with a private balcony or terrace, free Wi-Fi, and direct access to the garden."
        meta={['60–120 m²', 'Private balconies', '2–6 guests', 'From ₹8,500 / night']}
        image={image}
        imageCaption="King Room with Balcony · Lush garden view"
      />
      <StaysSection showIntro={false} showRates />
      <AmenitiesSection />
      <ReserveSection />
    </>
  )
}
