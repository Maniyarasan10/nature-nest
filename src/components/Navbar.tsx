import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  balconyImages,
  buildingImages,
  campfireImages,
  doubleRoomImages,
  familySuiteImages,
  outerSittingImages,
} from '../data/propertyImages'
import { address } from '../data/propertyData'
import { contact, routes } from '../data/site'
import { usePageTransition } from './page-transition-context'
import { TransitionLink } from './TransitionLink'
import { useSmoothScroll } from './smooth-scroll-context'

const SCROLL_THRESHOLD = 40

const drawerLinks = [
  { label: 'Sanctuary', to: routes.home, index: '01', image: outerSittingImages[0] ?? buildingImages[0], caption: 'The whole sanctuary' },
  { label: 'Suites', to: routes.suites, index: '02', image: familySuiteImages[0] ?? doubleRoomImages[0], caption: 'Three signature rooms' },
  { label: 'Auroville', to: routes.explore, index: '03', image: buildingImages[0] ?? outerSittingImages[0], caption: 'Field notes & map' },
  { label: 'The House', to: routes.house, index: '04', image: campfireImages[0] ?? balconyImages[0], caption: 'Rooms, garden & moments' },
  { label: 'Reserve', to: routes.reserve, index: '05', image: balconyImages[0] ?? outerSittingImages[1] ?? outerSittingImages[0], caption: 'A direct line to the house' },
] as const

const navLinks = drawerLinks.slice(0, 4)

function MenuIcon({ open }: { open: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useGSAP(() => {
    const el = ref.current
    if (!el) return
    const top = el.querySelector<HTMLElement>('[data-l="t"]')
    const bot = el.querySelector<HTMLElement>('[data-l="b"]')
    if (!top || !bot) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(top, { y: open ? 3.5 : 0, rotate: open ? 45 : 0, duration: 0.4, ease: 'power3.inOut', overwrite: true })
      gsap.to(bot, { y: open ? -3.5 : 0, rotate: open ? -45 : 0, duration: 0.4, ease: 'power3.inOut', overwrite: true })
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(top, { y: open ? 3.5 : 0, rotate: open ? 45 : 0 })
      gsap.set(bot, { y: open ? -3.5 : 0, rotate: open ? -45 : 0 })
    })
    return () => mm.revert()
  }, { scope: ref, dependencies: [open] })

  return (
    <span ref={ref} aria-hidden="true" className="relative inline-flex h-3.5 w-5 flex-col justify-between">
      <span data-l="t" className="block h-px w-full origin-center bg-current" />
      <span data-l="b" className="block h-px w-full origin-center bg-current" />
    </span>
  )
}

export function Navbar() {
  const { lenis } = useSmoothScroll()
  const { transitionTo } = usePageTransition()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activePreview, setActivePreview] = useState(0)
  const drawerRef = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const menuBtn = useRef<HTMLButtonElement>(null)

  const solid = open || scrolled || location.pathname !== routes.home

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    return () => { document.body.style.overflow = prev; lenis?.start() }
  }, [open, lenis])

  useEffect(() => {
    if (!open) return
    const menuButton = menuBtn.current
    const t = window.setTimeout(() => closeBtn.current?.focus(), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return }
      if (e.key !== 'Tab') return
      const focusable = drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (!focusable || focusable.length === 0) return
      const first = focusable[0]; const last = focusable[focusable.length - 1]
      if (!first || !last) return
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { window.clearTimeout(t); document.removeEventListener('keydown', onKey); window.setTimeout(() => menuButton?.focus(), 0) }
  }, [open])

  useGSAP(() => {
    const panel = drawerRef.current
    if (!panel) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (open) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.fromTo(panel, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.out' })
          .fromTo('[data-drawer-top]', { y: -16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, '-=0.4')
          .fromTo('[data-drawer-link]', { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, stagger: 0.06 }, '-=0.45')
          .fromTo('[data-drawer-preview]', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9 }, '-=0.55')
          .fromTo('[data-drawer-foot]', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7 }, '-=0.45')
        return () => tl.kill()
      }
      gsap.set(panel, { clipPath: 'inset(0 0 100% 0)' })
      gsap.set('[data-drawer-link]', { yPercent: 110, autoAlpha: 0 })
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(panel, { clipPath: open ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)' })
      if (open) gsap.set('[data-drawer-top],[data-drawer-link],[data-drawer-preview],[data-drawer-foot]', { autoAlpha: 1, y: 0, yPercent: 0 })
    })
    return () => mm.revert()
  }, { scope: drawerRef, dependencies: [open] })

  const go = useCallback((to: string) => { setOpen(false); window.setTimeout(() => transitionTo(to), 60) }, [transitionTo])

  const toggleMenu = () => {
    if (open) { setOpen(false); return }
    const idx = drawerLinks.findIndex((l) => l.to === location.pathname)
    setActivePreview(idx === -1 ? 0 : idx)
    setOpen(true)
  }

  const active = drawerLinks[activePreview] ?? drawerLinks[0]

  return (
    <>
      <header
        inert={open}
        className={`fixed inset-x-0 top-0 z-50 h-20 border-b transition-[background-color,border-color,color] duration-500 ease-serenity ${
          solid ? 'border-hairline bg-limestone/95 text-banyan md:backdrop-blur-md' : 'border-transparent bg-transparent text-limestone'
        }`}
      >
        <div className="mx-auto grid h-full w-full max-w-[100rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 whitespace-nowrap px-6 md:px-12 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          {/* Left: wordmark + micro-tag */}
          <TransitionLink to={routes.home} aria-label="Nature Nest In home" className="group flex min-w-0 flex-col justify-self-start">
            <span className="font-display text-[1.3rem] leading-none tracking-[-0.02em] transition-opacity duration-500 group-hover:opacity-70 md:text-[1.45rem]">
              NATURE NEST IN
            </span>
            <span className={`mt-1 font-sans text-[0.58rem] font-medium uppercase leading-none tracking-[0.2em] ${solid ? 'text-lichen' : 'text-limestone/65'}`}>
              AUROVILLE
            </span>
          </TransitionLink>

          {/* Center: 4 links */}
          <nav aria-label="Primary" className="hidden items-center justify-center gap-8 lg:flex xl:gap-10">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to
              return (
                <TransitionLink
                  key={link.to}
                  to={link.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative py-2 font-sans text-[0.72rem] font-medium uppercase leading-none tracking-[0.16em] transition-colors duration-500 ${
                    isActive ? 'text-current' : solid ? 'text-lichen hover:text-banyan' : 'text-limestone/75 hover:text-limestone'
                  }`}
                >
                  {link.label}
                  <span aria-hidden="true" className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-current transition-transform duration-500 ease-serenity ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                </TransitionLink>
              )
            })}
          </nav>

          {/* Right: Reserve + Menu */}
          <div className="flex items-center justify-self-end gap-4 sm:gap-6">
            <TransitionLink
              to={routes.reserve}
              label="Reserve"
              className={`hidden items-center justify-center border px-5 py-2.5 font-sans text-[0.68rem] font-medium uppercase leading-none tracking-[0.18em] transition-colors duration-500 ease-serenity sm:inline-flex ${
                solid
                  ? 'border-banyan/30 text-banyan hover:border-banyan hover:bg-banyan hover:text-limestone'
                  : 'border-limestone/45 text-limestone hover:bg-limestone hover:text-banyan'
              }`}
            >
              Reserve
            </TransitionLink>

            <button
              ref={menuBtn}
              type="button"
              onClick={toggleMenu}
              aria-expanded={open}
              aria-controls="nav-drawer"
              aria-haspopup="dialog"
              className={`group -mr-1 inline-flex items-center gap-3 font-sans text-[0.68rem] font-medium uppercase leading-none tracking-[0.18em] transition-colors duration-500 ${
                solid ? 'text-banyan hover:text-terracotta-ink' : 'text-limestone hover:text-terracotta'
              }`}
            >
              <span className="hidden sm:inline">{open ? 'Close' : 'Menu'}</span>
              <MenuIcon open={open} />
              <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen drawer */}
      <div
        ref={drawerRef}
        id="nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        style={{ clipPath: open ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)' }}
        className={`fixed inset-0 z-[100] bg-limestone [will-change:clip-path] ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        <div className="flex min-h-svh flex-col">
          <div data-drawer-top className="border-b border-hairline">
            <div className="mx-auto flex h-20 w-full max-w-[100rem] items-center justify-between px-6 md:px-12">
              <span className="micro-label text-terracotta-ink">Nature Nest In</span>
              <button ref={closeBtn} type="button" onClick={() => setOpen(false)} className="-mr-1 inline-flex items-center gap-3 font-sans text-[0.68rem] font-medium uppercase tracking-[0.18em] text-banyan transition-colors duration-500 hover:text-terracotta-ink">
                <span className="hidden sm:inline">Close</span>
                <MenuIcon open />
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto grid w-full max-w-[100rem] gap-10 px-6 py-10 md:px-12 lg:grid-cols-12 lg:gap-12 lg:py-14">
              <div className="lg:col-span-7">
                <ul>
                  {drawerLinks.map((link, index) => (
                    <li key={link.to} className="border-b border-hairline first:border-t">
                      <a
                        href={link.to}
                        data-drawer-link
                        onMouseEnter={() => setActivePreview(index)}
                        onFocus={() => setActivePreview(index)}
                        onClick={(e) => { e.preventDefault(); go(link.to) }}
                        className="group grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-3 py-5 text-banyan transition-colors duration-500 hover:text-terracotta-ink focus-visible:text-terracotta-ink"
                      >
                        <span className="micro-label tabular-nums text-lichen/70">{link.index}</span>
                        <span className="font-display text-[clamp(2.2rem,5.5vw,4.75rem)] leading-[0.92] tracking-[-0.025em] transition-transform duration-500 ease-serenity group-hover:translate-x-1.5">
                          {link.label}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div data-drawer-preview className="hidden lg:col-span-5 lg:block">
                <figure className="overflow-hidden border border-hairline bg-travertine">
                  <div className="relative h-[clamp(20rem,48vh,30rem)] w-full">
                    {open ? (
                      <img key={active.image.src} src={active.image.src} alt={active.image.alt} className="drawer-preview-enter h-full w-full object-cover" loading="lazy" decoding="async" />
                    ) : null}
                    <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-banyan/80 via-banyan/20 to-transparent p-6 pt-24 text-limestone">
                      <p className="micro-label tabular-nums">{active.index} · {active.caption}</p>
                    </figcaption>
                  </div>
                </figure>
                <p className="mt-5 max-w-[28ch] font-body text-[0.95rem] leading-relaxed text-lichen">
                  A quiet sanctuary near Abri, Kuilapalayam - between the Matrimandir and the sea.
                </p>
              </div>
            </div>
          </div>

          <div data-drawer-foot className="border-t border-hairline">
            <div className="mx-auto flex w-full max-w-[100rem] flex-col gap-2 px-6 py-5 font-sans text-[0.72rem] leading-relaxed tracking-[0.02em] text-lichen md:flex-row md:items-center md:justify-between md:px-12">
              <address className="not-italic">{address.line1}, {address.locality}, {address.region} {address.postalCode}</address>
              <a href={contact.phoneHref} className="w-fit border-b border-transparent pb-0.5 transition-colors duration-500 hover:border-banyan hover:text-banyan">{contact.phoneDisplay}</a>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

