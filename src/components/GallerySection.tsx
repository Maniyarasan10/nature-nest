import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { allGalleryImages } from '../data/propertyImages'
import { galleryIndex, photo, photoByAlt } from '../data/curatedImages'
import { useSmoothScroll } from './smooth-scroll-context'

const highlights = [
  { image: photo(7), aspect: 'aspect-[16/10]' },
  { image: photo(19), aspect: 'aspect-[4/5]' },
  { image: photoByAlt(/blue house with a balcony/i), aspect: 'aspect-square' },
  { image: photo(10), aspect: 'aspect-[3/4]' },
  { image: photo(1), aspect: 'aspect-[4/3]' },
  { image: photo(26), aspect: 'aspect-square' },
  { image: photo(37), aspect: 'aspect-[4/5]' },
  { image: photo(13), aspect: 'aspect-[16/9]' },
  { image: photoByAlt(/green flooring/i), aspect: 'aspect-[5/4]' },
]

const count = allGalleryImages.length

export function GallerySection() {
  const { lenis } = useSmoothScroll()
  const [active, setActive] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const lastFocused = useRef<HTMLElement | null>(null)

  const isOpen = active !== null
  const activeImage = active === null ? null : allGalleryImages[active]

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    closeRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActive(null)
        return
      }

      if (event.key === 'ArrowRight') {
        setActive((value) => (value === null ? value : (value + 1) % count))
        return
      }

      if (event.key === 'ArrowLeft') {
        setActive((value) => (value === null ? value : (value - 1 + count) % count))
        return
      }

      if (event.key === 'Tab') {
        const focusables = [closeRef.current, previousRef.current, nextRef.current].filter(
          (element): element is HTMLButtonElement => element !== null,
        )
        if (focusables.length === 0) return
        event.preventDefault()
        const current = focusables.indexOf(document.activeElement as HTMLButtonElement)
        const offset = event.shiftKey ? -1 : 1
        const next =
          current === -1
            ? 0
            : (current + offset + focusables.length) % focusables.length
        focusables[next].focus()
      }
    }

    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      lenis?.start()
      lastFocused.current?.focus()
    }
  }, [isOpen, lenis])

  const open = (index: number) => {
    lastFocused.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setActive(index)
  }

  const step = (direction: number) => {
    setActive((value) => (value === null ? value : (value + direction + count) % count))
  }

  return (
    <section id="gallery" className="bg-travertine py-section">
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="micro-label text-terracotta-ink">The gallery</p>
            <h2 data-reveal className="mt-6 max-w-[12ch] text-display-2 text-banyan">
              The property, unhurried.
            </h2>
          </div>

          <div className="max-w-sm">
            <p data-reveal className="text-lichen">
              Rooms, garden, and the small rituals between them. Open the full set to
              move from the balcony to the fireplace to the sea air.
            </p>
            <button
              type="button"
              onClick={() => open(0)}
              className="hairline mt-6 inline-flex items-center gap-2 px-4 py-3 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-banyan transition-colors duration-500 ease-serenity hover:border-banyan hover:text-terracotta-ink"
            >
              Open all {count} photographs
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {highlights.map(({ image, aspect }) => {
            const index = Math.max(0, galleryIndex(image))
            const number = String(index + 1).padStart(2, '0')

            return (
              <button
                key={image.src}
                type="button"
                onClick={() => open(index)}
                data-reveal
                className={`group relative mb-4 block w-full break-inside-avoid overflow-hidden hairline ${aspect}`}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="h-full w-full object-cover transition-transform duration-[1.4s] ease-serenity group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-banyan/80 via-banyan/20 to-transparent p-4 pt-16 text-limestone opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                >
                  <span className="micro-label">View photograph</span>
                  <span className="micro-label tabular-nums">{number}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {activeImage !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property photograph gallery"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActive(null)
          }}
          className="lightbox-enter fixed inset-0 z-[100] flex flex-col bg-banyan/95 text-limestone"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
            <p className="micro-label text-limestone/60">Nature Nest In · Photographs</p>
            <div className="flex items-center gap-4">
              <span aria-live="polite" className="micro-label tabular-nums text-limestone/60">
                {String((active ?? 0) + 1).padStart(2, '0')} / {count}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close gallery"
                className="flex h-10 w-10 items-center justify-center border border-limestone/25 transition-colors duration-500 hover:border-limestone hover:text-terracotta"
              >
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            onClick={(event) => {
              if (event.target === event.currentTarget) setActive(null)
            }}
            className="relative flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 pb-2 sm:px-8"
          >
            <button
              ref={previousRef}
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photograph"
              className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-limestone/25 bg-banyan/60 transition-colors duration-500 hover:border-limestone hover:text-terracotta sm:left-6"
            >
              <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>

            <figure className="flex max-h-full w-full flex-col items-center gap-4">
              <img
                key={activeImage.src}
                src={activeImage.src}
                alt={activeImage.alt}
                className="lightbox-image-enter max-h-[68svh] w-auto max-w-full object-contain"
              />
              <figcaption
                aria-live="polite"
                className="max-w-2xl text-left text-sm leading-relaxed text-limestone/70"
              >
                {activeImage.alt}
              </figcaption>
            </figure>

            <button
              ref={nextRef}
              type="button"
              onClick={() => step(1)}
              aria-label="Next photograph"
              className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-limestone/25 bg-banyan/60 transition-colors duration-500 hover:border-limestone hover:text-terracotta sm:right-6"
            >
              <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 pb-6 sm:px-8">
            <p className="micro-label text-limestone/60">Auroville · Pondicherry</p>
            <p className="micro-label text-limestone/60">Use ← → to browse</p>
          </div>
        </div>
      ) : null}
    </section>
  )
}
