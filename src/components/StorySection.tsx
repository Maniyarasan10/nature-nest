import { photo, photoByAlt } from '../data/curatedImages'

export function StorySection() {
  const gardenHouse = photoByAlt(/blue house with a balcony/i)
  const fireplace = photo(10)
  const view = photo(13)

  return (
    <section id="story" className="bg-travertine py-section">
      <div className="editorial-container">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="micro-label text-terracotta-ink">The sanctuary</p>
            <h2 data-reveal className="mt-6 max-w-[13ch] text-display-2 text-banyan">
              Shaped by red earth, rain, and quiet.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-14">
            <p data-reveal className="text-lede text-banyan">
              Nature Nest In sits near Abri in Kuilapalayam, a short drive from
              Matrimandir and the Bay of Bengal.
            </p>
            <p data-reveal className="mt-5 text-lichen">
              The property is built around a lush tropical garden, with lime-washed
              walls, laterite tones, and rooms that open to private balconies. Mornings
              begin with coffee from the artisanal coffee house; evenings gather around
              the outdoor fireplace and starlit lawn.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <figure data-image-reveal className="overflow-hidden hairline lg:col-span-7">
            <img
              src={gardenHouse.src}
              alt={gardenHouse.alt}
              className="aspect-[16/11] w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </figure>

          <div className="flex flex-col gap-8 lg:col-span-4 lg:col-start-9">
            <figure data-image-reveal className="overflow-hidden hairline">
              <img
                src={fireplace.src}
                alt={fireplace.alt}
                className="aspect-[4/5] w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </figure>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-hairline pt-6">
              <div>
                <dt className="micro-label text-lichen">Signature stays</dt>
                <dd className="mt-2 font-sans text-3xl font-medium leading-none tabular-nums text-banyan">03</dd>
              </div>
              <div>
                <dt className="micro-label text-lichen">Floor area</dt>
                <dd className="mt-2 font-sans text-3xl font-medium leading-none tabular-nums text-banyan">
                  60–120 m²
                </dd>
              </div>
              <div>
                <dt className="micro-label text-lichen">To Matrimandir</dt>
                <dd className="mt-2 font-sans text-3xl font-medium leading-none tabular-nums text-banyan">
                  2.6 km
                </dd>
              </div>
              <div>
                <dt className="micro-label text-lichen">To the sea</dt>
                <dd className="mt-2 font-sans text-3xl font-medium leading-none tabular-nums text-banyan">
                  3.9 km
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-16 grid gap-8 border-t border-hairline pt-10 lg:grid-cols-12">
          <p data-reveal className="micro-label text-lichen lg:col-span-3">
            A note on the pace
          </p>
          <blockquote
            data-reveal
            className="font-display text-title italic leading-[1.15] text-banyan lg:col-span-8 lg:col-start-5"
          >
            “Between the red earth and the sea, time moves a little slower.”
          </blockquote>
          <figure
            data-image-reveal
            className="hidden overflow-hidden hairline lg:col-span-1 lg:col-start-12 lg:block"
          >
            <img
              src={view.src}
              alt={view.alt}
              className="aspect-[3/4] w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>
      </div>
    </section>
  )
}
