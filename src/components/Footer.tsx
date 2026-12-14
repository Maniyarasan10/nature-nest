import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  ArrowUp,
  ArrowUpRight,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react'
import {
  address,
  checkInTime,
  checkOutTime,
} from '../data/propertyData'
import { contact, pageLinks, routes } from '../data/site'
import { createSplitReveal } from '../lib/splitTextReveal'
import { TransitionLink } from './TransitionLink'
import { useSmoothScroll } from './smooth-scroll-context'

const currentYear = new Date().getFullYear()
const footerLinks = pageLinks.filter((link) => link.to !== routes.home)

export function Footer() {
  const scope = useRef<HTMLElement>(null)
  const { scrollTo } = useSmoothScroll()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const revertHeading = createSplitReveal('[data-footer-heading]', {
          scroll: true,
          start: 'top 88%',
          duration: 1.15,
          lineStagger: 0.08,
          wordStagger: 0.016,
        })
        const wordmark = scope.current?.querySelector<HTMLElement>(
          '[data-footer-wordmark]',
        )

        if (wordmark) {
          gsap.fromTo(
            wordmark,
            {
              yPercent: 22,
              autoAlpha: 0.2,
              letterSpacing: '0.015em',
            },
            {
              yPercent: 0,
              autoAlpha: 1,
              letterSpacing: '-0.04em',
              ease: 'none',
              scrollTrigger: {
                trigger: scope.current,
                start: 'top 92%',
                end: 'bottom bottom',
                scrub: 1.1,
              },
            },
          )
        }

        return () => {
          revertHeading()
        }
      })

      return () => mm.revert()
    },
    { scope },
  )

  return (
    <footer
      ref={scope}
      className="relative overflow-hidden bg-banyan text-limestone"
    >
      <div className="editorial-container pb-8 pt-16 lg:pt-24">
        <div className="grid gap-12 border-b border-limestone/15 pb-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="micro-label flex items-center gap-2 text-limestone/55">
              <MapPin size={13} strokeWidth={1.5} aria-hidden="true" />
              Kuilapalayam · Auroville
            </p>
            <h2
              data-footer-heading
              aria-label="Stay close to the quiet."
              className="mt-6 max-w-[12ch] text-title text-limestone"
            >
              Stay close to the quiet.
            </h2>
            <address className="mt-6 max-w-xs text-sm not-italic leading-relaxed text-limestone/65">
              {address.line1}
              <br />
              {address.locality}
              <br />
              {address.region} {address.postalCode}
              <br />
              {address.country}
            </address>
          </div>

          <nav className="lg:col-span-3" aria-label="Footer">
            <p className="micro-label text-limestone/45">Explore</p>
            <ul className="mt-4 space-y-2.5">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <TransitionLink
                    to={link.to}
                    className="text-sm text-limestone/80 transition-colors duration-500 hover:text-limestone"
                  >
                    {link.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="micro-label text-limestone/45">Direct concierge</p>
            <a
              href={contact.phoneHref}
              className="mt-4 inline-flex items-center gap-2.5 font-sans text-[clamp(1.55rem,2.4vw,2.1rem)] font-medium leading-none tabular-nums text-limestone transition-colors duration-500 hover:text-terracotta"
            >
              {contact.phoneDisplay}
              <ArrowUpRight
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </a>
            <a
              href={`https://wa.me/${contact.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm text-limestone/65 transition-colors duration-500 hover:text-limestone"
            >
              <MessageCircle size={14} strokeWidth={1.5} aria-hidden="true" />
              Message on WhatsApp
            </a>

            <p className="mt-6 text-sm leading-relaxed tabular-nums text-limestone/55">
              Check-in from {checkInTime} · Check-out until {checkOutTime}
              <br />
              24-hour front desk · Airport transfers · Pet-friendly on request
            </p>

            <TransitionLink
              to={routes.reserve}
              className="group mt-7 inline-flex items-center gap-2 border border-limestone/35 px-5 py-3.5 text-[0.66rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 ease-serenity hover:border-limestone hover:bg-limestone hover:text-banyan"
            >
              Begin a reservation
              <ArrowUpRight
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </TransitionLink>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          <p className="micro-label tabular-nums text-limestone/45">
            © {currentYear} Nature Nest In
          </p>
          <p className="micro-label hidden text-limestone/45 sm:block">
            Auroville · Pondicherry · Tamil Nadu
          </p>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="group inline-flex items-center gap-2 self-start text-limestone/60 transition-colors duration-500 hover:text-limestone sm:self-auto"
          >
            <span className="micro-label">Back to top</span>
            <ArrowUp
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </div>

      <div className="overflow-hidden px-1 pb-1">
        <TransitionLink
          to={routes.home}
          aria-label="Nature Nest In — return home"
          data-footer-wordmark
          className="block whitespace-nowrap text-center font-display text-[clamp(2.7rem,12.2vw,13rem)] leading-[0.95] tracking-[-0.02em] text-limestone [will-change:transform]"
        >
          Nature Nest In
        </TransitionLink>
      </div>

      <div className="pointer-events-none absolute bottom-8 right-6 hidden items-center gap-2 text-limestone/25 lg:flex">
        <Phone size={12} strokeWidth={1.5} aria-hidden="true" />
        <span className="micro-label">On-site concierge</span>
      </div>
    </footer>
  )
}
