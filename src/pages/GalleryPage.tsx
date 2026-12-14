import { GalleryMasonry } from '../components/GalleryMasonry'
import { PageHero } from '../components/PageHero'
import { ReserveSection } from '../components/ReserveSection'
import { photo } from '../data/curatedImages'
import { allGalleryImages } from '../data/propertyImages'

export function GalleryPage() {
  const image = photo(13)

  return (
    <>
      <PageHero
        index="04"
        eyebrow="Gallery"
        title="A house, seen slowly."
        intro="Balconies, bedrooms, garden turns, and quiet thresholds, photographed across the property."
        note="The full series is drawn from Nature Nest In's own photographic record. Select any frame to open it."
        meta={[`${allGalleryImages.length} photographs`, 'The rooms', 'The garden', 'The coast']}
        image={image}
        imageCaption="The property · Red earth & tropical canopy"
      />
      <GalleryMasonry showIntro={false} />
      <ReserveSection />
    </>
  )
}
