export type BookingAddOnId = 'pet' | 'transfer'

export type BookingAddOn = {
  id: BookingAddOnId
  label: string
  detail: string
  price: number
  unit: string
}

export const roomNightlyEstimates: Record<string, number> = {
  'double-room': 8500,
  'king-room-with-balcony': 10500,
  'family-suite': 16500,
}

export const fallbackNightlyEstimate = 8500

export const bookingAddOns: BookingAddOn[] = [
  {
    id: 'pet',
    label: 'Pet-friendly preparation',
    detail: 'A bed, bowls, and garden access for one pet. Subject to confirmation.',
    price: 1200,
    unit: 'per stay',
  },
  {
    id: 'transfer',
    label: 'Puducherry Airport transfer',
    detail: 'A one-way pickup or drop arranged around your flight with PNY.',
    price: 900,
    unit: 'per transfer',
  },
]

export const estimateNote =
  'Indicative nightly estimates. Taxes, availability, and the final rate are confirmed directly by the property.'
