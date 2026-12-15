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
  note?: string
}

export const propertyName = 'Nature Nest In' as const

export const address = {
  line1: 'Near Abri, Kuilapalayam',
  locality: 'Auroville',
  region: 'Pondicherry, Tamil Nadu',
  postalCode: '605101',
  country: 'India',
  coordinates: { lat: 12.0069, lng: 79.8106 },
  displayCoordinates: '12.0069° N · 79.8106° E',
} as const

export const checkInTime = '12:00 PM' as const
export const checkOutTime = '11:00 AM' as const

export const proximities: readonly Proximity[] = [
  { name: 'Matrimandir, Auroville', distanceKm: 2.6 },
  { name: 'Puducherry Airport (PNY)', distanceKm: 2.79 },
  { name: 'Serenity Beach', distanceKm: 3.93 },
  { name: 'Sri Aurobindo Ashram', distanceKm: 6.38 },
  { name: 'White Town Seaside Promenade', distanceKm: 6.8 },
] as const

export const rooms: readonly RoomSpec[] = [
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
      'Free Wi-Fi',
    ],
    maxGuests: 'Max 2 Guests',
  },
  {
    id: 'king-room-with-balcony',
    name: 'King Room with Balcony',
    sizeSqm: 60,
    sizeSqft: 646,
    view: 'Lush Garden View',
    highlights: [
      'Private Balcony / Terrace',
      'Kitchenette & Dining Table',
      'Air Conditioning',
      'Free Wi-Fi',
    ],
    maxGuests: 'Max 3 Guests',
  },
  {
    id: 'family-suite',
    name: 'Family Suite',
    sizeSqm: 120,
    sizeSqft: 1292,
    view: 'Expansive Garden View',
    highlights: [
      'King + Full Bedding',
      'Private Lounge & Dining Area',
      'Air Conditioning',
      'Free Wi-Fi',
    ],
    maxGuests: 'Max 4+ Guests',
  },
] as const

export const amenities: readonly string[] = [
  'Lush tropical garden',
  'Stone outdoor campfire & starlit lawn',
  'Artisanal coffee house',
  'Private balcony dining',
  'Free private parking',
  'Airport transfers',
  'Bicycle & car hire',
  'Pet-friendly stays (on request)',
  '24-hour concierge',
] as const

export const property = {
  name: propertyName,
  address,
  checkInTime,
  checkOutTime,
  proximities,
  rooms,
  amenities,
} as const
