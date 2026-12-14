import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { BookingModal } from './BookingModal'
import { BookingContext } from './booking-context'
import type { BookingOpenOptions } from './booking-context'
import type { BookingPrefill } from '../lib/booking'

type BookingRequest = {
  key: number
  selection: BookingPrefill
  trigger: HTMLElement | null
}

type BookingProviderProps = {
  children: ReactNode
}

export function BookingProvider({ children }: BookingProviderProps) {
  const [request, setRequest] = useState<BookingRequest | null>(null)

  const openBooking = useCallback((options: BookingOpenOptions = {}) => {
    setRequest((current) => ({
      key: (current?.key ?? 0) + 1,
      selection: options.selection ?? {},
      trigger: options.trigger ?? null,
    }))
  }, [])

  const closeBooking = useCallback(() => setRequest(null), [])

  return (
    <BookingContext.Provider
      value={{
        openBooking,
        closeBooking,
        isOpen: request !== null,
      }}
    >
      {children}
      <BookingModal
        key={request?.key ?? 0}
        open={request !== null}
        initialSelection={request?.selection}
        trigger={request?.trigger ?? null}
        onClose={closeBooking}
      />
    </BookingContext.Provider>
  )
}
