export type RoomSpec = {
  id: string
  name: string
  sizeSqm: number
  sizeSqft: number
  view: string
  highlights: readonly string[]
  maxGuests: string
}

export type Proximity = {
  name: string
  distanceKm: number
}

export const checkInTime = '12:00 PM'
export const checkOutTime = '11:00 AM'

export const address = {
  line1: 'Near Abri, Kuilapalayam',
  locality: 'Auroville',
  region: 'Pondicherry, Tamil Nadu',
  postalCode: '605101',
  country: 'India',
} as const

export const proximities: Proximity[] = [
  { name: 'Matrimandir, Auroville', distanceKm: 2.6 },
  { name: 'Puducherry Airport (PNY)', distanceKm: 2.79 },
  { name: 'Serenity Beach', distanceKm: 3.93 },
  { name: 'Sri Aurobindo Ashram', distanceKm: 6.38 },
  { name: 'White Town Seaside Promenade', distanceKm: 6.8 },
]

export const rooms: RoomSpec[] = [
  {
    id: 'double-room',
    name: 'Double Room',
    sizeSqm: 60,
    sizeSqft: 646,
    view: 'Nature View',
    highlights: [
      'Private Balcony',
      'Dining Area',
      'Air Conditioning',
      'Refrigerator',
      'Free Wi-Fi',
    ],
    maxGuests: '2–4 Guests',
  },
  {
    id: 'king-room-with-balcony',
    name: 'King Room with Balcony',
    sizeSqm: 60,
    sizeSqft: 646,
    view: 'Lush Garden View',
    highlights: [
      'Private Balcony / Terrace',
      'Kitchenette',
      'Dining Table',
      'Free Wi-Fi',
    ],
    maxGuests: '4 Guests',
  },
  {
    id: 'family-suite',
    name: 'Family Suite',
    sizeSqm: 120,
    sizeSqft: 1292,
    view: 'Expansive Garden View',
    highlights: [
      'King + Full Bedding',
      'Private Lounge',
      'Dining Area',
      'Free Wi-Fi',
    ],
    maxGuests: '5–6 Guests',
  },
]

export const amenities: string[] = [
  'Lush tropical garden',
  'Outdoor fireplace & starlit lawn',
  'Artisanal coffee house',
  'Private balcony dining',
  'Free private parking',
  'Airport transfers',
  'Car and bicycle hire',
  'Pet-friendly stays (on request)',
  '24-hour front desk & concierge',
]

export const property = {
  name: 'Nature Nest In',
  address,
  checkInTime,
  checkOutTime,
  proximities,
  rooms,
  amenities,
} as const
