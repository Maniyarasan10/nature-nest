import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useSmoothScroll } from './smooth-scroll-context'

type PreloaderProps = {
  onDone: () => void
}

export function Preloader({ onDone }: PreloaderProps) {
  const scope = useRef<HTMLDivElement>(null)
  const { lenis } = useSmoothScroll()
  const [done, setDone] = useState(false)
  const [locked, setLocked] = useState(true)

  useEffect(() => {
    if (!locked) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    lenis?.stop()
    return () => {
      document.body.style.overflow = prev
      lenis?.start()
    }
  }, [locked, lenis])

  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      const counterEl = root.querySelector<HTMLElement>('[data-counter]')
      const counter = { v: 0 }
      let handed = false
      const handoff = () => {
        if (handed) return
        handed = true
        setLocked(false)
        onDone()
      }

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: () => setDone(true),
        })
        tl.fromTo('[data-crest]', { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'expo.out' }, 0)
          .fromTo(
            '[data-draw-brass]',
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.5, stagger: 0.08, ease: 'power3.inOut' },
            0.05,
          )
          .fromTo(
            '[data-draw-terra]',
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.25, stagger: 0.06, ease: 'power3.inOut' },
            0.35,
          )
          .fromTo('[data-seed]', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.7, ease: 'expo.out' }, 0.9)
          .fromTo('[data-word]', { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out' }, 0.45)
          .fromTo('[data-sub]', { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out' }, 0.75)
          .fromTo('[data-rule]', { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 1.8, ease: 'expo.out' }, 0.2)
          .to(
            counter,
            {
              v: 100,
              duration: 2.1,
              ease: 'expo.out',
              onUpdate: () => {
                if (counterEl) counterEl.textContent = String(Math.round(counter.v)).padStart(2, '0')
              },
              onComplete: () => {
                if (counterEl) counterEl.textContent = '100'
              },
            },
            0.15,
          )
          .to({}, { duration: 0.25 })
          .addLabel('exit')
          .call(handoff, undefined, 'exit')
          .to('[data-preloader-content]', { y: -28, autoAlpha: 0, duration: 0.6, ease: 'power3.inOut' }, 'exit')
          .to(root, { clipPath: 'inset(0 0 100% 0)', duration: 1.15, ease: 'expo.inOut' }, 'exit+=0.2')
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('[data-draw-brass], [data-draw-terra]', { strokeDashoffset: 0 })
        gsap.set('[data-word]', { yPercent: 0 })
        gsap.set('[data-sub]', { yPercent: 0, autoAlpha: 1 })
        gsap.set('[data-rule]', { scaleX: 1 })
        if (counterEl) counterEl.textContent = '100'
        handoff()
        setDone(true)
      })

      return () => mm.revert()
    },
    { scope, dependencies: [] },
  )

  if (done) return null

  return (
    <div
      ref={scope}
      data-preloader
      aria-hidden="true"
      className="fixed inset-0 z-[120] overflow-hidden bg-limestone"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
    >
      <span className="sr-only" role="status">Loading Nature Nest In</span>
      <div data-preloader-content className="mx-auto flex min-h-svh w-full max-w-[90rem] flex-col px-6 py-6 md:px-12 md:py-8">
        <header className="flex items-start justify-between gap-6 border-b border-hairline pb-4">
          <p className="micro-label text-brass">A quiet arrival</p>
          <p className="micro-label hidden text-lichen sm:block">Kuilapalayam, Auroville 605101</p>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center py-10">
          <svg
            data-crest
            viewBox="0 0 260 260"
            className="h-44 w-44 sm:h-56 sm:w-56"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {/* Brass: Matrimandir golden-ratio arcs / sanctuary rings */}
            <g stroke="#9E7B4F" strokeWidth="1">
              <circle data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" cx="130" cy="130" r="110" opacity="0.45" />
              <circle data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" cx="130" cy="130" r="67.98" opacity="0.35" />
              <circle data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" cx="130" cy="130" r="42.02" opacity="0.35" />
              <path data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 20 A110 110 0 0 1 240 130" opacity="0.55" />
              <path data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 240 A110 110 0 0 1 20 130" opacity="0.55" />
              <path data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M78 218 V118 C78 86 101 62 130 62 C159 62 182 86 182 118 V218" strokeWidth="1.1" opacity="0.7" />
              <path data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M96 218 V124 C96 100 111 84 130 84 C149 84 164 100 164 124 V218" strokeWidth="1.1" opacity="0.7" />
              {/* golden-ratio petal rays */}
              <path data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 62 V20" opacity="0.35" />
              <path data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M20 130 H62" opacity="0.25" />
              <path data-draw-brass pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M198 130 H240" opacity="0.25" />
            </g>

            {/* Terracotta: banyan root / botanical crest */}
            <g stroke="#B56547" strokeWidth="1.2">
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 78 C100 94 82 118 82 146 C82 176 102 198 130 206 C158 198 178 176 178 146 C178 118 160 94 130 78 Z" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 84 V206" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 104 C114 110 102 120 94 134" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 104 C146 110 158 120 166 134" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 128 C116 133 106 142 98 154" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 128 C144 133 154 142 162 154" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 152 C118 156 110 164 104 174" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 152 C142 156 150 164 156 174" />
              {/* banyan aerial roots */}
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M96 140 C84 148 76 164 74 184 C72 196 76 206 84 214" strokeWidth="1" opacity="0.85" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M164 140 C176 148 184 164 186 184 C188 196 184 206 176 214" strokeWidth="1" opacity="0.85" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M108 168 C100 182 96 196 98 214" strokeWidth="0.9" opacity="0.7" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M152 168 C160 182 164 196 162 214" strokeWidth="0.9" opacity="0.7" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 206 C124 214 122 224 122 234" strokeWidth="0.9" opacity="0.7" />
              <path data-draw-terra pathLength={1} strokeDasharray="1" strokeDashoffset="1" d="M130 206 C136 214 138 224 138 234" strokeWidth="0.9" opacity="0.7" />
            </g>

            <circle data-seed cx="130" cy="130" r="3" fill="#B56547" />
          </svg>

          <div className="mt-8 text-center">
            <p aria-label="Nature Nest In" className="font-display text-[clamp(2rem,7vw,5.25rem)] leading-[0.92] tracking-[-0.025em] text-banyan">
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-word className="block will-change-transform">NATURE NEST IN</span>
              </span>
            </p>
            <div className="mt-5 overflow-hidden pb-[0.1em]">
              <p data-sub className="micro-label text-[0.62rem] tracking-[0.2em] text-brass sm:text-[0.72rem]">
                AUROVILLE &middot; PONDICHERRY
              </p>
            </div>
          </div>
        </div>

        <footer className="border-t border-hairline pt-5">
          <div className="flex items-end justify-between gap-6">
            <p className="micro-label text-lichen">Preparing the sanctuary</p>
            <p className="font-sans text-[clamp(3.5rem,9vw,6.5rem)] font-medium leading-none tracking-[-0.04em] tabular-nums text-banyan">
              <span data-counter>00</span>
            </p>
          </div>
          <div className="mt-4 h-px bg-hairline">
            <div data-rule className="h-px origin-left bg-brass" style={{ transform: 'scaleX(0)' }} />
          </div>
        </footer>
      </div>
    </div>
  )
}









