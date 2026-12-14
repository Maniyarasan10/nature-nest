import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import CustomEase from 'gsap/CustomEase'
import { useSmoothScroll } from './smooth-scroll-context'

gsap.registerPlugin(CustomEase)

CustomEase.create('natureCurtain', 'M0,0 C0.76,0 0.24,1 1,1')

type PreloaderProps = {
  onDone: () => void
}

export function Preloader({ onDone }: PreloaderProps) {
  const scope = useRef<HTMLDivElement>(null)
  const { lenis } = useSmoothScroll()
  const [finished, setFinished] = useState(false)
  const [scrollLocked, setScrollLocked] = useState(true)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    if (!scrollLocked) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    lenis?.stop()
    return () => {
      document.body.style.overflow = previousOverflow
      lenis?.start()
    }
  }, [scrollLocked, lenis])

  useGSAP(
    () => {
      const panel = scope.current
      if (!panel) return

      const counterElement = panel.querySelector<HTMLElement>('[data-counter]')
      const counter = { value: 0 }
      let handedOff = false

      const handOff = () => {
        if (handedOff) return
        handedOff = true
        gsap.set(panel, { pointerEvents: 'none' })
        setExiting(true)
        setScrollLocked(false)
        onDone()
      }

      const finish = () => setFinished(true)
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: finish,
        })

        timeline
          .fromTo(
            '[data-preloader-meta]',
            { y: 12, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.85,
              stagger: 0.07,
              ease: 'expo.out',
            },
            0,
          )
          .fromTo(
            '[data-preloader-mark]',
            { autoAlpha: 0, scale: 0.96 },
            { autoAlpha: 1, scale: 1, duration: 1.15, ease: 'expo.out' },
            0.05,
          )
          .fromTo(
            '[data-draw-arc] [data-draw]',
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: 1.35,
              stagger: { each: 0.055, from: 'center' },
              ease: 'power3.inOut',
            },
            0.15,
          )
          .fromTo(
            '[data-draw-arch] [data-draw]',
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: 1.2,
              stagger: 0.12,
              ease: 'power3.inOut',
            },
            0.32,
          )
          .fromTo(
            '[data-draw-botanical] [data-draw]',
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: 1.15,
              stagger: { each: 0.04, from: 'center' },
              ease: 'power3.inOut',
            },
            0.38,
          )
          .fromTo(
            '[data-preloader-seed]',
            { scale: 0 },
            {
              scale: 1,
              duration: 0.85,
              ease: 'expo.out',
              transformOrigin: '50% 50%',
            },
            0.95,
          )
          .fromTo(
            '[data-wordmark-line]',
            { yPercent: 112 },
            {
              yPercent: 0,
              duration: 1.15,
              stagger: 0.11,
              ease: 'expo.out',
            },
            0.55,
          )
          .fromTo(
            '[data-caption-line]',
            { yPercent: 110 },
            { yPercent: 0, duration: 0.95, ease: 'expo.out' },
            0.78,
          )
          .fromTo(
            '[data-wordmark]',
            { letterSpacing: '0.28em' },
            { letterSpacing: '0.12em', duration: 1.35, ease: 'power3.out' },
            0.55,
          )
          .fromTo(
            '[data-caption-line]',
            { letterSpacing: '0.28em' },
            { letterSpacing: '0.12em', duration: 1.2, ease: 'power3.out' },
            0.78,
          )
          .to(
            counter,
            {
              value: 100,
              duration: 2,
              ease: 'expo.out',
              onUpdate: () => {
                if (counterElement) {
                  counterElement.textContent = String(
                    Math.round(counter.value),
                  ).padStart(2, '0')
                }
              },
              onComplete: () => {
                if (counterElement) counterElement.textContent = '100'
              },
            },
            0.3,
          )
          .fromTo(
            '[data-progress]',
            { scaleX: 0 },
            { scaleX: 1, duration: 2, ease: 'expo.out' },
            0.3,
          )
          .to({}, { duration: 0.22 })
          .addLabel('exit')
          .call(handOff, undefined, 'exit')
          .to(
            '[data-preloader-content]',
            { y: -24, autoAlpha: 0, duration: 0.62, ease: 'power3.inOut' },
            'exit',
          )
          .to(
            panel,
            {
              clipPath: 'inset(0 0 100% 0)',
              duration: 1.18,
              ease: 'natureCurtain',
            },
            'exit+=0.3',
          )

        let frame = 0
        let nextFrame = 0

        frame = window.requestAnimationFrame(() => {
          nextFrame = window.requestAnimationFrame(() => timeline.play(0))
        })

        return () => {
          window.cancelAnimationFrame(frame)
          window.cancelAnimationFrame(nextFrame)
          timeline.kill()
        }
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('[data-draw]', { strokeDashoffset: 0 })
        gsap.set('[data-preloader-seed]', { scale: 1 })
        gsap.set('[data-preloader-meta]', { y: 0, autoAlpha: 1 })
        gsap.set('[data-wordmark-line]', { yPercent: 0 })
        gsap.set('[data-caption-line]', { yPercent: 0, letterSpacing: '0.12em' })
        gsap.set('[data-wordmark]', { letterSpacing: '0.12em' })
        gsap.set('[data-preloader-content]', { y: 0, autoAlpha: 1 })
        gsap.set('[data-progress]', { scaleX: 1 })
        if (counterElement) counterElement.textContent = '100'
        handOff()
        finish()
      })

      return () => mm.revert()
    },
    { scope, dependencies: [] },
  )

  if (finished) return null

  return (
    <div
      ref={scope}
      data-preloader-panel
      aria-hidden={exiting ? true : undefined}
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      className={`fixed inset-0 z-[120] overflow-hidden bg-limestone [will-change:clip-path] ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {!exiting && (
        <span className="sr-only" role="status">
          Loading Nature Nest In
        </span>
      )}

      <div
        data-preloader-content
        aria-hidden="true"
        className="editorial-container flex min-h-svh flex-col py-5 sm:py-7"
      >
        <header
          data-preloader-meta
          className="flex items-start justify-between gap-6 border-b border-hairline pb-4"
        >
          <p className="micro-label text-brass">A quiet arrival</p>
          <p className="micro-label hidden text-right text-lichen sm:block">
            Kuilapalayam · Auroville 605101
          </p>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center py-8 sm:py-12">
          <svg
            data-preloader-mark
            viewBox="0 0 240 240"
            className="h-40 w-40 sm:h-52 sm:w-52"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <g
              data-draw-arc
              stroke="#9E7B4F"
              strokeWidth="1"
              opacity="0.48"
            >
              <circle
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                cx="120"
                cy="120"
                r="96"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 24 A96 96 0 0 1 216 120"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 216 A96 96 0 0 1 24 120"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 60 A60 60 0 0 1 180 120"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 180 A60 60 0 0 1 60 120"
              />
            </g>

            <g
              data-draw-arch
              stroke="#9E7B4F"
              strokeWidth="1.15"
              opacity="0.72"
            >
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M76 204 V113 C76 86 96 64 120 64 C144 64 164 86 164 113 V204"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M91 204 V118 C91 98 104 82 120 82 C136 82 149 98 149 118 V204"
              />
            </g>

            <g
              data-draw-botanical
              stroke="#B56547"
              strokeWidth="1.25"
              opacity="0.9"
            >
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 68 C95 82 79 104 79 128 C79 154 97 174 120 182 C143 174 161 154 161 128 C161 104 145 82 120 68Z"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 73 V182"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 95 C106 100 95 109 88 122"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 95 C134 100 145 109 152 122"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 116 C108 120 99 128 92 139"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 116 C132 120 141 128 148 139"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 137 C111 141 104 147 99 156"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 137 C129 141 136 147 141 156"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 156 C114 160 109 165 106 172"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 156 C126 160 131 165 134 172"
              />
            </g>

            <g
              data-draw-botanical
              stroke="#9E7B4F"
              strokeWidth="1"
              opacity="0.74"
            >
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 182 C113 191 109 201 107 214"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 182 C127 191 131 201 133 214"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M120 182 C117 192 119 203 118 216"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M96 128 C84 122 74 112 68 99"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M144 128 C156 122 166 112 172 99"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M88 146 C76 144 65 138 57 128"
              />
              <path
                data-draw
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                d="M152 146 C164 144 175 138 183 128"
              />
            </g>

            <circle
              data-preloader-seed
              className="text-terracotta"
              fill="currentColor"
              cx="120"
              cy="120"
              r="2.7"
            />
          </svg>

          <div className="mt-7 w-full text-center sm:mt-9">
            <p
              data-wordmark
              aria-label="Nature Nest In"
              className="font-display text-[clamp(1.55rem,6.2vw,4.8rem)] leading-[0.95] tracking-[-0.02em] text-banyan"
            >
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-wordmark-line className="block will-change-transform">
                  NATURE
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-wordmark-line className="block will-change-transform">
                  NEST IN
                </span>
              </span>
            </p>

            <div className="mt-4 overflow-hidden pb-[0.14em]">
              <p
                data-caption-line
                className="micro-label text-[0.6rem] tracking-[0.16em] text-brass sm:text-xs"
              >
                AUROVILLE · PONDICHERRY
              </p>
            </div>
          </div>
        </div>

        <footer data-preloader-meta>
          <div className="flex items-end justify-between gap-5 border-t border-hairline pt-5">
            <div className="pb-1">
              <p className="micro-label text-brass">Preparing the sanctuary</p>
              <p className="mt-2 max-w-[22rem] text-xs leading-relaxed text-lichen sm:text-sm">
                A garden room held between red earth and the sea.
              </p>
            </div>
            <p className="font-sans text-[clamp(3.5rem,9vw,6rem)] font-medium leading-none tracking-[-0.04em] tabular-nums text-banyan">
              <span data-counter>00</span>
            </p>
          </div>

          <div className="mt-4 h-px bg-hairline">
            <div
              data-progress
              className="h-px origin-left bg-brass"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-4">
            <span className="micro-label text-lichen">Arriving</span>
            <span className="micro-label hidden text-lichen/70 sm:block">
              Nature Nest In · Auroville
            </span>
          </div>
        </footer>
      </div>
    </div>
  )
}
