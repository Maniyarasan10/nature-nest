import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { address, checkInTime, checkOutTime } from '../data/propertyData'
import { pageLinks, routes } from '../data/site'
import { TransitionLink } from './TransitionLink'
import { useSmoothScroll } from './smooth-scroll-context'

const currentYear = new Date().getFullYear()
const footerLinks = pageLinks.filter((link) => link.to !== routes.home)

export function SiteFooter() {
  const { scrollTo } = useSmoothScroll()

  return (
    <footer className="bg-limestone">
      <div className="editorial-container py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <TransitionLink
              to={routes.home}
              className="font-display text-3xl leading-none text-banyan transition-colors duration-500 hover:text-terracotta-ink"
            >
              Nature Nest In
            </TransitionLink>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-lichen">
              A quiet boutique stay near Abri, Kuilapalayam, Auroville—tropical
              garden, private balconies, and unhurried coastal air.
            </p>
          </div>

          <nav className="lg:col-span-3" aria-label="Footer">
            <p className="micro-label text-lichen">Explore</p>
            <ul className="mt-4 space-y-2.5">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <TransitionLink
                    to={link.to}
                    className="text-sm text-banyan transition-colors duration-500 hover:text-terracotta-ink"
                  >
                    {link.label}
                  </TransitionLink>
                </li>
              ))}
              <li>
                <TransitionLink
                  to={routes.reserve}
                  className="inline-flex items-center gap-1.5 text-sm text-banyan transition-colors duration-500 hover:text-terracotta-ink"
                >
                  Check availability
                  <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </TransitionLink>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="micro-label text-lichen">Visit</p>
            <address className="mt-4 text-sm not-italic leading-relaxed text-banyan">
              {address.line1}
              <br />
              {address.locality}
              <br />
              {address.region} {address.postalCode}
            </address>
            <p className="mt-4 text-sm leading-relaxed text-lichen">
              Check-in from {checkInTime} · Check-out until {checkOutTime}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center">
          <p className="micro-label text-lichen">© {currentYear} Nature Nest In</p>
          <p className="micro-label text-lichen">
            Kuilapalayam · Auroville · Pondicherry
          </p>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="group inline-flex items-center gap-2 self-start text-lichen transition-colors hover:text-banyan sm:self-auto"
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
    </footer>
  )
}
