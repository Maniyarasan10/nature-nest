export const bookingUrl =
  'https://www.agoda.com/en-in/nature-nest-in/hotel/pondicherry-in.html'

export const contact = {
  phoneDisplay: '+91 80564 94729',
  phoneHref: 'tel:+918056494729',
  whatsappNumber: '918056494729',
  email: 'hello@naturenestin.com',
} as const

export const booking = {
  phoneDisplay: contact.phoneDisplay,
  phoneTel: contact.phoneHref.replace('tel:', ''),
  whatsappNumber: contact.whatsappNumber,
  email: contact.email,
  url: bookingUrl,
} as const

export const routes = {
  home: '/',
  suites: '/suites',
  explore: '/explore',
  house: '/house',
  reserve: '/reserve',
} as const

export type RoutePath = (typeof routes)[keyof typeof routes]
export type SiteRoute = RoutePath

export type PageLink = {
  label: string
  shortLabel: string
  to: SiteRoute
  index: string
  caption: string
  title: string
}

export const pageLinks: PageLink[] = [
  { label: 'Home', shortLabel: 'Home', to: routes.home, index: '01', caption: 'The whole sanctuary', title: 'Nature Nest In - Auroville Boutique Sanctuary' },
  { label: 'Suites & Rates', shortLabel: 'Suites', to: routes.suites, index: '02', caption: 'Three signature stays', title: 'Suites & Rates - Nature Nest In' },
  { label: 'Auroville Guide', shortLabel: 'Explore', to: routes.explore, index: '03', caption: 'Field notes & map', title: 'Auroville Guide - Nature Nest In' },
  { label: 'The House', shortLabel: 'House', to: routes.house, index: '04', caption: 'Rooms, garden & moments', title: 'The House - Nature Nest In' },
  { label: 'Direct Inquiry', shortLabel: 'Reserve', to: routes.reserve, index: '05', caption: 'A direct line to the house', title: 'Direct Inquiry - Nature Nest In' },
]
