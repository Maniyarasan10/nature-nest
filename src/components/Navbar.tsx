import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { photo } from '../data/curatedImages'
import { address } from '../data/propertyData'
import { contact, routes } from '../data/site'
import { usePageTransition } from './page-transition-context'
import { NavbarReserve } from './NavbarReserve'
import { TransitionLink } from './TransitionLink'
import { useSmoothScroll } from './smooth-scroll-context'

const SCROLL_THRESHOLD = 40

const drawerLinks = [
  {
    label: 'Sanctuary',
    to: routes.home,
    index: '01',
    image: photo(13),
    caption: 'The whole sanctuary',
  },
  {
    label: 'Suites',
    to: routes.suites,
    index: '02',
    image: photo(1),
    caption: 'Three signature rooms',
  },
  {
    label: 'Auroville',
    to: routes.explore,
    index: '03',
    image: photo(7),
    caption: 'Field notes & map',
  },
  {
    label: 'Gallery',
    to: routes.gallery,
    index: '04',
    image: photo(20),
    caption: 'The photographic record',
  },
  {
    label: 'Reserve',
    to: routes.reserve,
    index: '05',
    image: photo(16),
    caption: 'A direct line to the house',
  },
] as const

const navLinks = drawerLinks.slice(0, 4)

function MenuIcon({ open }: { open: boolean }) {
  const scope = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const icon = scope.current
      if (!icon) return

      const topLine = icon.querySelector<HTMLElement>('[data-menu-line="top"]')
      const bottomLine = icon.querySelector<HTMLElement>(
        '[data-menu-line="bottom"]',
      )
      if (!topLine || !bottomLine) return

      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(topLine, {
          y: open ? 3.5 : 0,
          rotate: open ? 45 : 0,
          duration: 0.45,
          ease: 'power3.inOut',
          overwrite: true,
        })
        gsap.to(bottomLine, {
          y: open ? -3.5 : 0,
          rotate: open ? -45 : 0,
          duration: 0.45,
          ease: 'power3.inOut',
          overwrite: true,
        })
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(topLine, { y: open ? 3.5 : 0, rotate: open ? 45 : 0 })
        gsap.set(bottomLine, { y: open ? -3.5 : 0, rotate: open ? -45 : 0 })
      })

      return () => mm.revert()
    },
    { scope, dependencies: [open] },
  )

  return (
    <span ref={scope} aria-hidden="true" className="relative inline-block h-4 w-5">
      <span
        data-menu-line="top"
        className="absolute inset-x-0 top-1 block h-px bg-current"
      />
      <span
        data-menu-line="bottom"
        className="absolute inset-x-0 bottom-1 block h-px bg-current"
      />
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
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const solid = open || scrolled || location.pathname !== routes.home

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    return () => {
      document.body.style.overflow = previousOverflow
      lenis?.start()
    }
  }, [open, lenis])

  useEffect(() => {
    if (!open) return
    const menuButton = menuButtonRef.current
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 60)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const focusable = drawerRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      )
      if (!focusable || focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      window.setTimeout(() => menuButton?.focus(), 0)
    }
  }, [open])

  useGSAP(
    () => {
      const panel = drawerRef.current
      if (!panel) return

      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (open) {
          const timeline = gsap.timeline({
            defaults: { ease: 'power3.out' },
          })

          timeline
            .fromTo(
              panel,
              { clipPath: 'inset(0 0 100% 0)' },
              {
                clipPath: 'inset(0 0 0% 0)',
                duration: 0.9,
                ease: 'expo.out',
              },
            )
            .fromTo(
              '[data-drawer-top]',
              { y: -16, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.7 },
              '-=0.4',
            )
            .fromTo(
              '[data-drawer-link]',
              { yPercent: 110, autoAlpha: 0 },
              {
                yPercent: 0,
                autoAlpha: 1,
                duration: 0.9,
                stagger: 0.06,
              },
              '-=0.45',
            )
            .fromTo(
              '[data-drawer-preview]',
              { autoAlpha: 0, y: 20 },
              { autoAlpha: 1, y: 0, duration: 0.9 },
              '-=0.55',
            )
            .fromTo(
              '[data-drawer-foot]',
              { autoAlpha: 0, y: 16 },
              { autoAlpha: 1, y: 0, duration: 0.7 },
              '-=0.45',
            )

          return () => timeline.kill()
        }

        gsap.set(panel, { clipPath: 'inset(0 0 100% 0)' })
        gsap.set('[data-drawer-link]', { yPercent: 110, autoAlpha: 0 })
        return
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        if (open) {
          gsap.set(panel, { clipPath: 'inset(0 0 0% 0)' })
          gsap.set(
            '[data-drawer-top], [data-drawer-link], [data-drawer-preview], [data-drawer-foot]',
            { autoAlpha: 1, y: 0, yPercent: 0 },
          )
        } else {
          gsap.set(panel, { clipPath: 'inset(0 0 100% 0)' })
        }
      })

      return () => mm.revert()
    },
    { scope: drawerRef, dependencies: [open] },
  )

  const go = useCallback(
    (to: string) => {
      setOpen(false)
      window.setTimeout(() => {
        transitionTo(to)
      }, 60)
    },
    [transitionTo],
  )

  const toggleMenu = () => {
    if (open) {
      setOpen(false)
      return
    }

    const currentIndex = drawerLinks.findIndex(
      (link) => link.to === location.pathname,
    )
    setActivePreview(currentIndex === -1 ? 0 : currentIndex)
    setOpen(true)
  }

  const active = drawerLinks[activePreview] ?? drawerLinks[0]

  return (
    <>
      <header
        inert={open}
        className={`fixed inset-x-0 top-0 z-50 h-20 border-b transition-[background-color,border-color,color,backdrop-filter] duration-500 ease-serenity ${
          solid
            ? 'border-hairline bg-limestone/95 text-banyan backdrop-blur-md'
            : 'border-transparent bg-transparent text-limestone'
        }`}
      >
        <div className="mx-auto grid h-full w-full max-w-[90rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 whitespace-nowrap px-6 md:px-12 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6">
          <TransitionLink
            to={routes.home}
            aria-label="Nature Nest In home"
            className="group flex min-w-0 flex-col justify-self-start"
          >
            <span className="font-display text-[1.28rem] leading-none tracking-[-0.015em] transition-opacity duration-500 group-hover:opacity-70 md:text-[1.4rem]">
              Nature Nest In
            </span>
            <span
              className={`micro-label mt-1 hidden text-[0.58rem] leading-none tracking-[0.16em] md:block ${
                solid ? 'text-lichen' : 'text-limestone/60'
              }`}
            >
              AUROVILLE
            </span>
          </TransitionLink>

          <nav
            aria-label="Primary"
            className="hidden items-center justify-center gap-8 lg:flex xl:gap-10"
          >
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to
              return (
                <TransitionLink
                  key={link.to}
                  to={link.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative py-2 text-xs font-medium uppercase leading-none tracking-[0.18em] transition-colors duration-500 ${
                    isActive
                      ? 'text-current'
                      : solid
                        ? 'text-lichen hover:text-banyan'
                        : 'text-limestone/70 hover:text-limestone'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-current transition-transform duration-500 ease-serenity ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </TransitionLink>
              )
            })}
          </nav>

          <div className="flex items-center justify-self-end gap-2 sm:gap-4">
            <NavbarReserve solid={solid} />

            <button
              ref={menuButtonRef}
              type="button"
              onClick={toggleMenu}
              aria-expanded={open}
              aria-controls="nav-drawer"
              aria-haspopup="dialog"
              className={`-mr-2 inline-flex h-11 w-11 items-center justify-center transition-colors duration-500 ${
                solid
                  ? 'text-banyan hover:text-terracotta-ink'
                  : 'text-limestone hover:text-terracotta'
              }`}
            >
              <MenuIcon open={open} />
              <span className="sr-only">
                {open ? 'Close menu' : 'Open menu'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={drawerRef}
        id="nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        style={{
          clipPath: open ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)',
        }}
        className={`fixed inset-0 z-[100] bg-limestone [will-change:clip-path] ${
          open ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="flex min-h-svh flex-col">
          <div data-drawer-top className="border-b border-hairline">
            <div className="mx-auto flex h-20 w-full max-w-[90rem] items-center justify-between px-6 md:px-12">
              <span className="micro-label text-terracotta-ink">Index</span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setOpen(false)}
                className="-mr-2 inline-flex h-11 items-center gap-3 text-banyan transition-colors duration-500 hover:text-terracotta-ink"
              >
                <span className="micro-label hidden sm:inline">Close</span>
                <MenuIcon open />
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto grid w-full max-w-[90rem] gap-10 px-6 py-8 md:px-12 lg:grid-cols-12 lg:gap-12 lg:py-12">
              <div className="lg:col-span-7">
                <ul>
                  {drawerLinks.map((link, index) => (
                    <li key={link.to} className="border-b border-hairline first:border-t">
                      <a
                        href={link.to}
                        data-drawer-link
                        onMouseEnter={() => setActivePreview(index)}
                        onFocus={() => setActivePreview(index)}
                        onClick={(event) => {
                          event.preventDefault()
                          go(link.to)
                        }}
                        className="group grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-3 py-4 text-banyan transition-colors duration-500 hover:text-terracotta-ink focus-visible:text-terracotta-ink lg:py-5"
                      >
                        <span className="micro-label tabular-nums text-lichen/70">
                          {link.index}
                        </span>
                        <span className="font-display text-[clamp(2rem,5.5vw,4.5rem)] leading-[0.95] tracking-[-0.02em] transition-transform duration-500 ease-serenity group-hover:translate-x-1">
                          {link.label}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div data-drawer-preview className="hidden lg:col-span-5 lg:block">
                <figure className="overflow-hidden border border-hairline bg-travertine">
                  <div className="relative h-[clamp(18rem,45vh,28rem)] w-full">
                    {open ? (
                      <img
                        key={active.image.src}
                        src={active.image.src}
                        alt={active.image.alt}
                        className="drawer-preview-enter h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                    <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-banyan/80 via-banyan/20 to-transparent p-5 pt-20 text-limestone">
                      <p className="micro-label tabular-nums">
                        {active.index} · {active.caption}
                      </p>
                    </figcaption>
                  </div>
                </figure>
              </div>
            </div>
          </div>

          <div data-drawer-foot className="border-t border-hairline">
            <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-2 px-6 py-5 text-xs leading-relaxed text-lichen md:flex-row md:items-center md:justify-between md:px-12">
              <address className="not-italic">
                {address.line1}, {address.locality}, {address.region}{' '}
                {address.postalCode}
              </address>
              <a
                href={contact.phoneHref}
                className="w-fit border-b border-transparent pb-0.5 transition-colors duration-500 hover:border-banyan hover:text-banyan"
              >
                {contact.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
