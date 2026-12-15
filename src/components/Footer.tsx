import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUp, ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react'
import { address, checkInTime, checkOutTime, proximities } from '../data/propertyData'
import { contact, pageLinks, routes } from '../data/site'
import { TransitionLink } from './TransitionLink'
import { useSmoothScroll } from './smooth-scroll-context'

gsap.registerPlugin(ScrollTrigger)

const currentYear = new Date().getFullYear()
const footerLinks = pageLinks.filter((link) => link.to !== routes.home)
const landmarkDistances = proximities
  .filter((p) => ['Matrimandir (Auroville)', 'Serenity Beach', 'White Town Seaside Promenade', 'Puducherry Airport (PNY)'].includes(p.name))
  .map((p) => ({ name: p.name.replace(' (Auroville)', '').replace(' (PNY)', ''), km: p.distanceKm }))

export function Footer() {
  const scope = useRef<HTMLElement>(null)
  const { scrollTo } = useSmoothScroll()

  useGSAP(() => {
    const mm = gsap.matchMedia()
    const wrap = scope.current?.querySelector<HTMLElement>('[data-footer-wordmark-wrap]')
    const mark = scope.current?.querySelector<HTMLElement>('[data-footer-wordmark]')
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px) and (pointer: fine)', () => {
      if (wrap && mark) {
        gsap.fromTo(mark, { yPercent: 110 }, { yPercent: 0, ease: 'none', force3D: true, scrollTrigger: { trigger: wrap, start: 'top 98%', end: 'bottom 100%', scrub: 1, invalidateOnRefresh: true } })
      }
    })
    mm.add('(prefers-reduced-motion: no-preference) and ((max-width: 767px) or (pointer: coarse))', () => {
      if (mark) gsap.set(mark, { yPercent: 0, clearProps: 'transform' })
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      if (mark) gsap.set(mark, { clearProps: 'all', yPercent: 0 })
    })
    return () => mm.revert()
  }, { scope })

  return (
    <footer ref={scope} className="relative overflow-hidden bg-banyan text-limestone">
      <div className="editorial-container pb-8 pt-16 lg:pt-24">
        <div className="grid gap-12 border-b border-limestone/15 pb-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className="micro-label flex items-center gap-2 text-limestone/55">
              <MapPin size={13} strokeWidth={1.5} aria-hidden="true" />
              Kuilapalayam &middot; Auroville
            </p>
            <address className="mt-6 max-w-xs text-sm not-italic leading-relaxed text-limestone/70">
              {address.line1}
              <br />
              {address.locality}
              <br />
              {address.region} {address.postalCode}
              <br />
              {address.country}
            </address>
            <ul className="mt-8 space-y-2.5">
              {landmarkDistances.map((d) => (
                <li key={d.name} className="flex items-baseline justify-between gap-6 border-b border-limestone/10 pb-2 text-sm text-limestone/65">
                  <span>{d.name}</span>
                  <span className="tabular-nums text-limestone/80">{d.km} km</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="micro-label text-limestone/45">Direct concierge</p>
            <a href={contact.phoneHref} className="mt-4 inline-flex items-center gap-2.5 font-sans text-[clamp(1.55rem,2.4vw,2.1rem)] font-medium leading-none tabular-nums text-limestone transition-colors duration-500 hover:text-terracotta">
              {contact.phoneDisplay}
              <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a href={`https://wa.me/${contact.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm text-limestone/65 transition-colors duration-500 hover:text-limestone">
              <MessageCircle size={14} strokeWidth={1.5} aria-hidden="true" />
              Message on WhatsApp
            </a>
            <p className="mt-4 text-sm text-limestone/55">
              <a href={`mailto:${contact.email}`} className="transition-colors duration-300 hover:text-limestone">{contact.email}</a>
            </p>
            <div className="mt-8 border-t border-limestone/15 pt-6">
              <p className="micro-label text-limestone/45">Hours &amp; care</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-limestone/55">Check-in</dt>
                  <dd className="tabular-nums text-limestone/85">From {checkInTime}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-limestone/55">Check-out</dt>
                  <dd className="tabular-nums text-limestone/85">Until {checkOutTime}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-limestone/55">Front desk</dt>
                  <dd className="text-limestone/85">24 hours</dd>
                </div>
              </dl>
              <p className="mt-4 text-[0.78rem] leading-relaxed text-limestone/50">Airport transfers &middot; Bicycle &amp; car hire &middot; Pet-friendly on request</p>
            </div>
          </div>

          <nav className="lg:col-span-3 lg:col-start-10" aria-label="Footer navigation">
            <p className="micro-label text-limestone/45">Navigation</p>
            <ul className="mt-5 space-y-3">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <TransitionLink to={link.to} className="group inline-flex items-center gap-2 text-sm text-limestone/75 transition-colors duration-500 hover:text-limestone">
                    <span className="border-b border-transparent pb-0.5 transition-colors duration-500 group-hover:border-limestone/40">{link.label}</span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
            <TransitionLink to={routes.reserve} className="group mt-8 inline-flex items-center gap-2 border border-limestone/35 px-5 py-3.5 text-[0.66rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 ease-serenity hover:border-limestone hover:bg-limestone hover:text-banyan">
              Begin a reservation
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </TransitionLink>
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          <p className="micro-label tabular-nums text-limestone/45">&copy; {currentYear} Nature Nest In</p>
          <p className="micro-label hidden text-limestone/45 sm:block">Auroville &middot; Pondicherry &middot; Tamil Nadu</p>
          <button type="button" onClick={() => scrollTo(0)} className="group inline-flex items-center gap-2 self-start text-limestone/60 transition-colors duration-500 hover:text-limestone sm:self-auto">
            <span className="micro-label">Back to top</span>
            <ArrowUp size={14} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      <div data-footer-wordmark-wrap className="relative overflow-hidden px-1 pb-2 pt-4">
        <div className="overflow-hidden">
          <TransitionLink
            to={routes.home}
            aria-label="Nature Nest In - return home"
            data-footer-wordmark
            className="block whitespace-nowrap text-center font-display text-[clamp(2.8rem,12.4vw,13.5rem)] leading-[0.88] tracking-[-0.025em] text-limestone md:[will-change:transform]"
          >
            NATURE NEST IN
          </TransitionLink>
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-limestone/10" />
      </div>

      <div className="pointer-events-none absolute bottom-8 right-6 hidden items-center gap-2 text-limestone/20 lg:flex">
        <Phone size={12} strokeWidth={1.5} aria-hidden="true" />
        <span className="micro-label">On-site concierge</span>
      </div>
    </footer>
  )
}
