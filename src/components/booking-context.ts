import { createContext, useContext } from 'react'
import type { BookingPrefill } from '../lib/booking'

export type BookingOpenOptions = {
  selection?: BookingPrefill
  trigger?: HTMLElement | null
}

export type BookingContextValue = {
  openBooking: (options?: BookingOpenOptions) => void
  closeBooking: () => void
  isOpen: boolean
}

export const BookingContext = createContext<BookingContextValue | null>(null)

export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext)
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider')
  }
  return context
}
