import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

const LABELS: Record<string, string> = {
  suite: 'VIEW SUITE',
  explore: 'EXPLORE',
  open: 'OPEN',
}

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const el = cursorRef.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      const labelEl = el.querySelector<HTMLElement>('[data-cursor-label]')
      const xTo = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' })
      gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.85 })

      let visible = false
      const show = (label: string) => {
        if (labelEl) labelEl.textContent = label
        if (!visible) {
          visible = true
          gsap.to(el, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto' })
        }
      }
      const hide = () => {
        if (!visible) return
        visible = false
        gsap.to(el, { autoAlpha: 0, scale: 0.85, duration: 0.3, ease: 'power3.out', overwrite: 'auto' })
      }

      const onMove = (e: PointerEvent) => {
        xTo(e.clientX)
        yTo(e.clientY)
        const target = e.target as HTMLElement | null
        const hit = target?.closest<HTMLElement>('[data-cursor]')
        if (hit) {
          const key = hit.dataset.cursor || 'open'
          show(LABELS[key] ?? key.toUpperCase())
        } else {
          hide()
        }
      }
      const onLeave = () => hide()

      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerleave', onLeave)
      document.documentElement.classList.add('has-custom-cursor')
      return () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerleave', onLeave)
        document.documentElement.classList.remove('has-custom-cursor')
        hide()
      }
    })
    return () => mm.revert()
  }, { scope: cursorRef })

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[160] hidden md:block"
      style={{ opacity: 0 }}
    >
      <div className="flex items-center gap-2 border border-limestone/35 bg-banyan/80 px-4 py-2 md:backdrop-blur-sm">
        <span className="h-1 w-1 rounded-full bg-terracotta" />
        <span data-cursor-label className="font-sans text-[0.6rem] font-medium uppercase tracking-[0.18em] tabular-nums text-limestone">
          VIEW
        </span>
      </div>
    </div>
  )
}
