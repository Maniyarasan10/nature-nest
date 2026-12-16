import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function ArchitecturalFrame() {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1280px) and (pointer: fine)', () => {
      const progress = scope.current?.querySelector<HTMLElement>('[data-frame-progress]')
      if (progress) {
        gsap.fromTo(progress, { scaleY: 0 }, {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: { start: 0, end: 'max', scrub: 0.2, invalidateOnRefresh: true },
        })
      }
    })
    mm.add('(prefers-reduced-motion: reduce) and (min-width: 1280px)', () => {
      const progress = scope.current?.querySelector<HTMLElement>('[data-frame-progress]')
      if (progress) gsap.set(progress, { scaleY: 1 })
    })
    return () => mm.revert()
  }, { scope })

  return (
    <div ref={scope} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[40] hidden xl:block">
      {/* vertical guide lines */}
      <div className="absolute inset-y-0 left-6 w-px bg-banyan/[0.07] md:left-12" />
      <div className="absolute inset-y-0 right-6 w-px bg-banyan/[0.07] md:right-12" />

      {/* left micro-coordinates */}
      <div className="absolute left-6 top-1/2 origin-left -translate-y-1/2 -rotate-90 md:left-12">
        <p className="font-sans text-[0.52rem] font-medium uppercase tracking-[0.24em] text-banyan/35 whitespace-nowrap [font-variant-numeric:tabular-nums]">
          12.0069° N · 79.8106° E — Kuilapalayam
        </p>
      </div>

      {/* right scroll progress hairline */}
      <div className="absolute right-6 top-28 bottom-28 w-px md:right-12">
        <div className="absolute inset-0 bg-banyan/[0.06]" />
        <div data-frame-progress className="absolute inset-0 origin-top bg-terracotta/60" style={{ transform: 'scaleY(0)' }} />
        <span className="absolute -top-6 right-0 font-sans text-[0.5rem] uppercase tracking-[0.2em] text-banyan/30 [writing-mode:vertical-rl] rotate-180">Scroll</span>
      </div>
    </div>
  )
}
