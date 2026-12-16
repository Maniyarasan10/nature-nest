import { buildingImages, outerSittingImages } from '../data/propertyImages'

export function StorySection() {
  const gardenHouse = buildingImages[1] ?? buildingImages[0]
  const gardenDetail = outerSittingImages[3] ?? outerSittingImages[0]

  return (
    <section className="py-section" aria-labelledby="story-heading">
      <div className="editorial-container">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8 lg:items-start">
          <div className="lg:col-span-4 lg:pt-2">
            <p className="micro-label text-terracotta-ink">The place</p>
            <div className="mt-6 h-px w-10 bg-terracotta/50" aria-hidden="true" />
            <h2
              id="story-heading"
              data-reveal
              className="mt-6 max-w-[10ch] text-display-2 text-banyan"
            >
              Not a hotel. A home.
            </h2>
            <p data-reveal className="mt-8 max-w-[28rem] text-lichen">
              A small, family-kept sanctuary in Kuilapalayam. Three rooms, a generous garden, and real quiet.
            </p>
            <div data-reveal className="mt-8 flex max-w-[24rem] flex-wrap gap-x-2 gap-y-2.5">
              {['3 suites', '2–4+ guests', '12:00 PM check-in', '11:00 AM check-out'].map((item) => (
                <span key={item} className="border border-hairline bg-limestone/40 px-3 py-1.5 font-sans text-[0.64rem] uppercase tracking-[0.13em] tabular-nums text-lichen">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <figure data-image-reveal className="overflow-hidden border border-hairline lg:col-span-5 lg:col-start-6">
            <img
              src={gardenHouse.src}
              alt={gardenHouse.alt}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover object-center sm:aspect-[3/4]"
            />
            <figcaption className="border-t border-hairline bg-limestone/50 px-4 py-3 font-sans text-[0.72rem] tracking-[0.04em] text-lichen">
              The house at Nature Nest In
            </figcaption>
          </figure>

          <figure
            data-image-reveal
            className="overflow-hidden border border-hairline lg:col-span-3 lg:col-start-11 lg:mt-32"
          >
            <img
              src={gardenDetail.src}
              alt={gardenDetail.alt}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover object-center"
            />
            <figcaption className="mt-0 border-t border-hairline bg-limestone/50 px-4 py-3 font-sans text-[0.72rem] tracking-[0.04em] text-lichen">
              Garden paths, red earth
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
