import { useState } from 'react'
import {
  ArrowDownRight,
  Bike,
  Clock,
  Compass,
  MapPin,
} from 'lucide-react'
import {
  address,
  checkInTime,
  checkOutTime,
} from '../data/propertyData'
import { routes } from '../data/site'
import { TransitionLink } from './TransitionLink'

type PinLabelPosition = 'top' | 'bottom' | 'left' | 'right'

type MapDestination = {
  id: 'property' | 'matrimandir' | 'serenity' | 'airport' | 'white-town'
  name: string
  shortLabel: string
  area: string
  distanceKm: number | null
  x: number
  y: number
  labelPosition: PinLabelPosition
  route: string | null
  summary: string
  car: string
  bicycle: string
  tip: string
}

const destinations: MapDestination[] = [
  {
    id: 'property',
    name: 'Nature Nest In',
    shortLabel: 'Nature Nest In',
    area: 'Kuilapalayam · Auroville',
    distanceKm: null,
    x: 492,
    y: 430,
    labelPosition: 'right',
    route: null,
    summary:
      'The house sits near Abri in Kuilapalayam, with the garden, coffee house, and outdoor fireplace on site.',
    car: 'At the gate',
    bicycle: 'On-site',
    tip: 'Coffee is poured at the garden house; the outdoor fireplace is for guests after dark.',
  },
  {
    id: 'matrimandir',
    name: 'Matrimandir',
    shortLabel: 'Matrimandir',
    area: 'Auroville · west',
    distanceKm: 2.6,
    x: 272,
    y: 240,
    labelPosition: 'bottom',
    route: 'M492 430 C438 398 372 330 272 240',
    summary:
      'The Matrimandir sits at the centre of Auroville, 2.6 km west of the gate. Dawn is the quietest approach.',
    car: '8 min',
    bicycle: '18 min',
    tip: 'Go at first light. Carry water, leave shoes at the viewpoint, and keep voices low.',
  },
  {
    id: 'serenity',
    name: 'Serenity Beach',
    shortLabel: 'Serenity Beach',
    area: 'Bay of Bengal · east',
    distanceKm: 3.93,
    x: 806,
    y: 300,
    labelPosition: 'left',
    route: 'M492 430 C590 420 714 360 806 300',
    summary:
      'A wide, soft-sand beach at the edge of the Bay of Bengal, 3.93 km east of Kuilapalayam.',
    car: '10 min',
    bicycle: '22 min',
    tip: 'The surf is gentlest early; the shoreline is quietest before breakfast.',
  },
  {
    id: 'airport',
    name: 'Puducherry Airport',
    shortLabel: 'PNY Airport',
    area: 'Puducherry · south',
    distanceKm: 2.79,
    x: 438,
    y: 605,
    labelPosition: 'top',
    route: 'M492 430 C480 500 456 556 438 605',
    summary:
      'Puducherry Airport (PNY) is 2.79 km south. Airport transfers can be arranged through the front desk.',
    car: '7 min transfer',
    bicycle: '18 min',
    tip: 'Share your flight time in advance; the desk can arrange a transfer around your arrival.',
  },
  {
    id: 'white-town',
    name: 'White Town Promenade',
    shortLabel: 'White Town',
    area: 'Pondicherry · south-east',
    distanceKm: 6.8,
    x: 730,
    y: 620,
    labelPosition: 'top',
    route: 'M492 430 C550 512 652 574 730 620',
    summary:
      'The French Quarter grid and seaside promenade, 6.8 km south-east of the property.',
    car: '16 min',
    bicycle: '32 min',
    tip: 'Walk the grid late afternoon, then finish on the promenade as the light drops.',
  },
]

const pinLabelClasses: Record<PinLabelPosition, string> = {
  top: 'bottom-full left-1/2 mb-3 -translate-x-1/2 text-center',
  bottom: 'top-full left-1/2 mt-3 -translate-x-1/2 text-center',
  left: 'right-full top-1/2 mr-3 -translate-y-1/2 text-right',
  right: 'left-full top-1/2 ml-3 -translate-y-1/2 text-left',
}

export function InteractiveLocationMap() {
  const [selectedId, setSelectedId] = useState<MapDestination['id']>('matrimandir')
  const selected =
    destinations.find((destination) => destination.id === selectedId) ??
    destinations[0]
  const distanceLabel =
    selected.distanceKm === null ? 'On-site' : `${selected.distanceKm} km`

  return (
    <section id="location" className="relative overflow-hidden bg-limestone py-section">
      <div className="editorial-container">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
          <p className="micro-label text-terracotta-ink lg:col-span-2">
            The location
          </p>
          <div className="lg:col-span-6 lg:col-start-3">
            <h2
              data-reveal
              className="max-w-[13ch] text-display-2 text-banyan"
            >
              A quiet base, with the coast in reach.
            </h2>
          </div>
          <div className="lg:col-span-3 lg:col-start-10 lg:pt-3">
            <p data-reveal className="text-lede text-banyan">
              A schematic of the land around Kuilapalayam, drawn as a field note.
            </p>
            <p data-reveal className="mt-5 text-sm leading-relaxed text-lichen">
              Select a pin for travel times, bicycle and car notes, and a local
              suggestion for the day.
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          <div className="lg:col-span-8">
            <div
              role="group"
              aria-label="Schematic map of Nature Nest In, Matrimandir, Serenity Beach, Puducherry Airport, and White Town Promenade"
              className="relative aspect-[10/7] overflow-hidden border border-banyan/20 bg-banyan"
            >
              <svg
                viewBox="0 0 1000 700"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
                className="map-svg absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="location-map-land" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#253229" />
                    <stop offset="1" stopColor="#17211b" />
                  </linearGradient>
                  <linearGradient id="location-map-water" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1b2b28" />
                    <stop offset="1" stopColor="#14201c" />
                  </linearGradient>
                  <pattern
                    id="location-map-grid"
                    width="50"
                    height="50"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M50 0H0V50"
                      fill="none"
                      stroke="#f6f2ea"
                      strokeOpacity="0.035"
                      strokeWidth="1"
                    />
                  </pattern>
                  <radialGradient id="location-map-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0" stopColor="#b56547" stopOpacity="0.22" />
                    <stop offset="1" stopColor="#b56547" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="1000" height="700" fill="url(#location-map-land)" />
                <rect width="1000" height="700" fill="url(#location-map-grid)" />

                <path
                  d="M820 0 C780 92 834 156 800 248 C772 326 826 408 798 488 C776 552 828 626 852 700 L1000 700 L1000 0 Z"
                  fill="url(#location-map-water)"
                />
                <path
                  d="M820 0 C780 92 834 156 800 248 C772 326 826 408 798 488 C776 552 828 626 852 700"
                  fill="none"
                  stroke="#f6f2ea"
                  strokeOpacity="0.16"
                  strokeWidth="1.5"
                />

                <g fill="none" stroke="#f6f2ea" strokeOpacity="0.09">
                  <path d="M856 30 C826 116 870 178 840 258 C812 332 854 402 832 474 C814 532 854 604 874 670" />
                  <path d="M888 18 C854 108 900 178 870 262 C844 338 888 412 864 490 C848 548 882 614 904 684" />
                  <path d="M924 8 C892 102 932 174 906 256 C882 334 920 412 898 492 C884 550 914 618 934 690" />
                  <path d="M962 22 C934 110 970 182 946 268 C924 344 958 418 938 500 C924 558 950 624 970 692" />
                </g>

                <g fill="none" stroke="#f6f2ea" strokeOpacity="0.055">
                  <path d="M-20 138 C90 72 218 106 286 176 C344 236 318 318 238 364 C156 412 54 394 -20 438" />
                  <path d="M-20 174 C94 111 208 140 266 204 C316 260 292 326 222 366 C148 408 58 394 -20 430" />
                  <path d="M-20 214 C82 160 188 184 234 238 C276 288 254 340 194 372 C132 406 58 396 -20 426" />
                  <path d="M-20 472 C78 428 182 440 252 478 C322 516 402 500 472 468 C544 436 610 450 678 484 C746 518 818 512 900 474" />
                  <path d="M-20 510 C80 470 176 478 246 510 C316 542 398 530 474 500 C548 470 616 482 686 514 C754 546 828 542 906 508" />
                  <path d="M-20 552 C82 516 172 520 244 548 C316 576 396 568 474 540 C548 512 620 524 692 552 C760 580 832 578 910 548" />
                  <path d="M330 70 C396 30 482 46 526 96 C568 144 552 212 498 246 C444 280 370 262 334 214 C298 166 286 100 330 70 Z" />
                  <path d="M346 86 C402 56 472 70 506 110 C540 150 528 202 486 228 C444 254 384 240 354 202 C324 164 314 108 346 86 Z" />
                  <path d="M362 104 C406 82 462 92 488 122 C514 152 506 190 474 210 C442 230 394 220 370 192 C346 164 338 120 362 104 Z" />
                </g>

                <g fill="none" stroke="#f6f2ea" strokeOpacity="0.1" strokeLinecap="round">
                  <path d="M88 568 C232 526 364 484 492 430 C622 376 748 334 866 304" strokeWidth="10" />
                  <path d="M420 700 C442 616 466 524 492 430 C518 332 578 232 658 122" strokeWidth="8" />
                  <path d="M806 28 C786 126 826 210 814 300 C802 390 832 478 822 572 C816 628 840 676 858 700" strokeWidth="7" />
                </g>
                <g
                  fill="none"
                  stroke="#f6f2ea"
                  strokeOpacity="0.26"
                  strokeWidth="1"
                  strokeDasharray="2 10"
                  strokeLinecap="round"
                >
                  <path d="M88 568 C232 526 364 484 492 430 C622 376 748 334 866 304" />
                  <path d="M420 700 C442 616 466 524 492 430 C518 332 578 232 658 122" />
                  <path d="M806 28 C786 126 826 210 814 300 C802 390 832 478 822 572 C816 628 840 676 858 700" />
                </g>

                <g fill="none" stroke="#f6f2ea" strokeOpacity="0.12">
                  <path d="M448 402 L532 402 L548 430 L502 458 L446 438 Z" />
                  <path d="M458 414 L510 414 L520 430 L492 444 L458 432 Z" />
                  <path d="M508 380 L548 386 L560 410 L534 422 L504 414 Z" />
                  <path d="M436 456 L472 462 L480 488 L446 492 Z" />
                  <path d="M548 446 L574 452 L580 474 L552 478 Z" />
                  <path d="M404 386 L428 384 L434 404 L410 408 Z" />
                </g>

                <g fill="#f6f2ea" fillOpacity="0.055">
                  <circle cx="154" cy="238" r="24" />
                  <circle cx="188" cy="266" r="16" />
                  <circle cx="128" cy="286" r="18" />
                  <circle cx="220" cy="216" r="13" />
                  <circle cx="614" cy="196" r="20" />
                  <circle cx="648" cy="226" r="14" />
                  <circle cx="588" cy="244" r="11" />
                  <circle cx="342" cy="562" r="18" />
                  <circle cx="380" cy="586" r="12" />
                  <circle cx="304" cy="596" r="15" />
                  <circle cx="678" cy="426" r="17" />
                  <circle cx="712" cy="410" r="11" />
                </g>

                <g fill="none" stroke="#f6f2ea" strokeOpacity="0.12">
                  <path d="M154 262 V296 M188 282 V314 M128 304 V334 M220 229 V258" />
                  <path d="M614 216 V250 M648 240 V268 M588 255 V282" />
                  <path d="M342 580 V614 M380 598 V626 M304 611 V645" />
                  <path d="M678 443 V470 M712 421 V446" />
                </g>

                <circle cx="492" cy="430" r="76" fill="url(#location-map-glow)" />

                {destinations.map((destination) =>
                  destination.route ? (
                    <path
                      key={destination.id}
                      d={destination.route}
                      className={`map-route ${
                        destination.id === selectedId ? 'map-route-active' : ''
                      }`}
                    />
                  ) : null,
                )}

                <g fill="#f6f2ea" fillOpacity="0.28" fontSize="11" letterSpacing="3">
                  <text x="492" y="356" textAnchor="middle">
                    KUILAPALAYAM
                  </text>
                  <text x="220" y="170" textAnchor="middle">
                    A U R O V I L L E
                  </text>
                  <text
                    x="900"
                    y="352"
                    textAnchor="middle"
                    transform="rotate(90 900 352)"
                  >
                    B A Y  O F  B E N G A L
                  </text>
                  <text x="778" y="468" textAnchor="middle">
                    EAST COAST ROAD
                  </text>
                  <text x="570" y="586" textAnchor="middle">
                    PUDUCHERRY
                  </text>
                </g>

                <g
                  transform="translate(62 76)"
                  fill="none"
                  stroke="#f6f2ea"
                  strokeOpacity="0.28"
                >
                  <circle r="28" />
                  <path d="M0 -18 L6 10 L0 4 L-6 10 Z" fill="#b56547" stroke="none" />
                  <path d="M0 -28 V-18 M0 18 V28 M-28 0 H-18 M18 0 H28" />
                  <text
                    x="0"
                    y="-38"
                    textAnchor="middle"
                    fill="#f6f2ea"
                    fillOpacity="0.48"
                    stroke="none"
                    fontSize="10"
                    letterSpacing="2"
                  >
                    N
                  </text>
                </g>

                <g transform="translate(62 640)">
                  <path
                    d="M0 0 H150"
                    stroke="#f6f2ea"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  <path
                    d="M0 -5 V5 M75 -4 V4 M150 -5 V5"
                    stroke="#f6f2ea"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  <text
                    y="18"
                    fill="#f6f2ea"
                    fillOpacity="0.38"
                    fontSize="10"
                    letterSpacing="1.5"
                  >
                    0
                  </text>
                  <text
                    x="75"
                    y="18"
                    textAnchor="middle"
                    fill="#f6f2ea"
                    fillOpacity="0.38"
                    fontSize="10"
                    letterSpacing="1.5"
                  >
                    1
                  </text>
                  <text
                    x="150"
                    y="18"
                    textAnchor="end"
                    fill="#f6f2ea"
                    fillOpacity="0.38"
                    fontSize="10"
                    letterSpacing="1.5"
                  >
                    2 KM
                  </text>
                  <text
                    x="178"
                    y="2"
                    fill="#f6f2ea"
                    fillOpacity="0.28"
                    fontSize="9"
                    letterSpacing="2"
                  >
                    SCHEMATIC
                  </text>
                </g>

                <text
                  x="938"
                  y="62"
                  textAnchor="end"
                  fill="#f6f2ea"
                  fillOpacity="0.3"
                  fontSize="9"
                  letterSpacing="2"
                >
                  605101 · TAMIL NADU
                </text>
              </svg>

              <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-4 sm:inset-x-6 sm:top-5">
                <div>
                  <p className="micro-label text-limestone/55">Field map 01</p>
                  <p className="mt-1 font-display text-lg leading-none text-limestone/90">
                    Kuilapalayam · Auroville
                  </p>
                </div>
                <Compass
                  size={18}
                  strokeWidth={1.25}
                  aria-hidden="true"
                  className="mt-1 hidden text-limestone/45 sm:block"
                />
              </div>

              {destinations.map((destination, index) => {
                const isSelected = destination.id === selectedId
                const isProperty = destination.id === 'property'

                return (
                  <button
                    key={destination.id}
                    type="button"
                    aria-label={`${destination.name}${
                      destination.distanceKm === null
                        ? ', on-site'
                        : `, ${destination.distanceKm} kilometres away`
                    }`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(destination.id)}
                    style={{
                      left: `${destination.x / 10}%`,
                      top: `${destination.y / 7}%`,
                    }}
                    className="map-pin group absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                  >
                    <span
                      aria-hidden="true"
                      className={`map-pin-pulse absolute inset-1 rounded-full border ${
                        isSelected ? 'border-terracotta/75' : 'border-limestone/35'
                      }`}
                      style={{ animationDelay: `${index * 0.45}s` }}
                    />
                    <span
                      className={`relative flex items-center justify-center rounded-full border transition-all duration-500 ease-serenity ${
                        isSelected
                          ? 'h-4 w-4 border-terracotta bg-terracotta'
                          : 'h-3 w-3 border-limestone/65 bg-banyan group-hover:border-limestone group-hover:bg-terracotta/70'
                      } ${isProperty ? 'shadow-[0_0_0_5px_rgba(181,101,71,0.14)]' : ''}`}
                    >
                      <span
                        className={`rounded-full bg-limestone transition-all duration-500 ${
                          isSelected ? 'h-1.5 w-1.5' : 'h-1 w-1'
                        }`}
                      />
                    </span>

                    <span
                      aria-hidden="true"
                      className={`micro-label pointer-events-none absolute whitespace-nowrap text-[0.6rem] transition-[opacity,color] duration-500 ${
                        pinLabelClasses[destination.labelPosition]
                      } ${
                        isSelected
                          ? 'text-limestone opacity-100'
                          : 'text-limestone/55 opacity-0 sm:opacity-100'
                      }`}
                    >
                      {destination.shortLabel}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-3 flex items-center justify-between gap-5 border-t border-hairline pt-3">
              <p className="micro-label text-lichen/70">
                From the gate · distances in kilometres
              </p>
              <p className="micro-label text-lichen/50">Schematic · not to scale</p>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div
              aria-live="polite"
              className="h-full border border-hairline bg-travertine/55 p-6 sm:p-7"
            >
              <div
                key={selected.id}
                className="map-panel-enter flex h-full flex-col"
              >
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className="micro-label text-terracotta-ink">
                      {selected.area}
                    </p>
                    <p className="mt-2 text-sm text-lichen">
                      {selected.distanceKm === null
                        ? 'At the property'
                        : 'Approx. from the gate'}
                    </p>
                  </div>
                  <span className="font-sans text-3xl font-medium leading-none tabular-nums text-banyan">
                    {distanceLabel}
                  </span>
                </div>

                <h3 className="mt-6 max-w-[13ch] text-display-3 text-banyan">
                  {selected.name}
                </h3>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-lichen">
                  {selected.summary}
                </p>

                <dl className="mt-7 grid grid-cols-2 border-y border-hairline">
                  <div className="border-r border-hairline py-4 pr-5">
                    <dt className="micro-label flex items-center gap-2 text-lichen">
                      <MapPin size={12} strokeWidth={1.5} aria-hidden="true" />
                      By car
                    </dt>
                    <dd className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
                      {selected.car}
                    </dd>
                  </div>
                  <div className="py-4 pl-5">
                    <dt className="micro-label flex items-center gap-2 text-lichen">
                      <Bike size={12} strokeWidth={1.5} aria-hidden="true" />
                      By bicycle
                    </dt>
                    <dd className="mt-2 font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
                      {selected.bicycle}
                    </dd>
                  </div>
                </dl>

                <div className="mt-7">
                  <p className="micro-label text-terracotta-ink">A local note</p>
                  <p className="mt-3 text-sm leading-relaxed text-banyan">
                    {selected.tip}
                  </p>
                </div>

                <div className="mt-7 border-t border-hairline pt-5">
                  <p className="micro-label flex items-center gap-2 text-lichen">
                    <Bike size={13} strokeWidth={1.5} aria-hidden="true" />
                    Bicycle &amp; car hire
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-lichen">
                    Bicycles, cars, and airport transfers can be arranged at the
                    24-hour front desk.
                  </p>
                </div>

                <TransitionLink
                  to={routes.reserve}
                  className="group mt-auto flex items-center justify-between gap-6 border-t border-hairline pt-5 text-left"
                >
                  <span className="text-sm text-banyan">
                    <span className="border-b border-hairline pb-1 transition-colors duration-500 group-hover:border-banyan">
                      Plan your stay
                    </span>
                  </span>
                  <ArrowDownRight
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-terracotta transition-transform duration-500 ease-serenity group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  />
                </TransitionLink>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 border-t border-hairline pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div>
            <p className="micro-label text-lichen">Address</p>
            <address className="mt-3 text-sm not-italic leading-relaxed text-banyan">
              {address.line1}
              <br />
              {address.locality}, {address.region} {address.postalCode}
            </address>
          </div>
          <div>
            <p className="micro-label flex items-center gap-2 text-lichen">
              <Clock size={12} strokeWidth={1.5} aria-hidden="true" />
              Check-in
            </p>
            <p className="mt-3 font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
              From {checkInTime}
            </p>
          </div>
          <div>
            <p className="micro-label flex items-center gap-2 text-lichen">
              <Clock size={12} strokeWidth={1.5} aria-hidden="true" />
              Check-out
            </p>
            <p className="mt-3 font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
              Until {checkOutTime}
            </p>
          </div>
          <div>
            <p className="micro-label text-lichen">At the desk</p>
            <p className="mt-3 text-sm leading-relaxed text-banyan">
              Bicycles, car hire, and airport transfers, around the clock.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
