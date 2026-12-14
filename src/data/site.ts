export const bookingUrl =
  'https://www.agoda.com/en-in/nature-nest-in/hotel/pondicherry-in.html'

export const contact = {
  phoneDisplay: '+91 80564 94729',
  phoneHref: 'tel:+918056494729',
  whatsappNumber: '918056494729',
} as const

export const routes = {
  home: '/',
  suites: '/suites',
  explore: '/explore',
  gallery: '/gallery',
  reserve: '/reserve',
} as const

export type SiteRoute = (typeof routes)[keyof typeof routes]

export type PageLink = {
  label: string
  shortLabel: string
  to: SiteRoute
  index: string
  caption: string
  title: string
}

export const pageLinks: PageLink[] = [
  {
    label: 'Home',
    shortLabel: 'Home',
    to: routes.home,
    index: '01',
    caption: 'The whole sanctuary',
    title: 'Nature Nest In — Auroville Boutique Sanctuary',
  },
  {
    label: 'Suites & Rates',
    shortLabel: 'Suites',
    to: routes.suites,
    index: '02',
    caption: 'Three signature stays',
    title: 'Suites & Rates — Nature Nest In',
  },
  {
    label: 'Auroville Guide',
    shortLabel: 'Explore',
    to: routes.explore,
    index: '03',
    caption: 'Field notes & map',
    title: 'Auroville Guide — Nature Nest In',
  },
  {
    label: 'Gallery',
    shortLabel: 'Gallery',
    to: routes.gallery,
    index: '04',
    caption: 'Forty-three photographs',
    title: 'Gallery — Nature Nest In',
  },
  {
    label: 'Direct Inquiry',
    shortLabel: 'Reserve',
    to: routes.reserve,
    index: '05',
    caption: 'A direct line to the house',
    title: 'Direct Inquiry — Nature Nest In',
  },
]
