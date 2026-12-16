import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, MessageCircle } from 'lucide-react'
import {
  checkInTime,
  checkOutTime,
  rooms,
} from '../data/propertyData'
import { contact } from '../data/site'
import {
  addDaysToInput,
  createBookingSelection,
  formatBookingDate,
  maxGuestsForRoom,
  suggestedRoomIdForGuests,
  todayInputValue,
} from '../lib/booking'
import type { BookingSelection } from '../lib/booking'

type NavbarReserveProps = {
  solid: boolean
}

const fieldLabelClass = 'micro-label block text-lichen'
const fieldControlClass =
  'mt-1 block h-9 w-full min-w-0 bg-transparent font-sans text-base leading-none tabular-nums text-banyan outline-none [color-scheme:light]'

export function NavbarReserve({ solid }: NavbarReserveProps) {
  const [open, setOpen] = useState(false)
  const [selection, setSelection] = useState<BookingSelection>(() =>
    createBookingSelection(),
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const panelId = useId()

  const today = todayInputValue()
  const checkOutMin = addDaysToInput(selection.checkIn, 1)
  const room = rooms.find((entry) => entry.id === selection.roomId) ?? rooms[0]
  const guestOptions = Array.from({ length: 6 }, (_, index) => index + 1)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleCheckIn = (value: string) => {
    setSelection((current) => ({
      ...current,
      checkIn: value,
      checkOut:
        !value || current.checkOut <= value
          ? addDaysToInput(value, 1)
          : current.checkOut,
    }))
  }

  const handleCheckOut = (value: string) => {
    setSelection((current) => ({
      ...current,
      checkOut:
        value && current.checkIn && value <= current.checkIn
          ? addDaysToInput(current.checkIn, 1)
          : value,
    }))
  }

  const handleRoomChange = (roomId: string) => {
    setSelection((current) => ({
      ...current,
      roomId,
      guests: Math.min(current.guests, maxGuestsForRoom(roomId)),
    }))
  }

  const handleGuestsChange = (guests: number) => {
    setSelection((current) => {
      const roomId = suggestedRoomIdForGuests(guests)
      return {
        ...current,
        guests: Math.min(Math.max(guests, 1), maxGuestsForRoom(roomId)),
        roomId,
      }
    })
  }

  const message = `Hello Nature Nest In, I would like to reserve a stay: ${room.name}, ${formatBookingDate(selection.checkIn)} to ${formatBookingDate(selection.checkOut)}, ${selection.guests} ${
    selection.guests === 1 ? 'guest' : 'guests'
  }. Check-in from ${checkInTime}, check-out until ${checkOutTime}.`
  const whatsappHref = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        className={`inline-flex items-center justify-center gap-1.5 border px-3.5 py-2.5 text-[0.64rem] font-medium uppercase leading-none tracking-[0.18em] transition-colors duration-500 ease-serenity sm:px-4 ${
          open
            ? 'border-banyan bg-banyan text-limestone'
            : solid
              ? 'border-banyan/25 text-banyan hover:border-banyan hover:bg-banyan hover:text-limestone'
              : 'border-limestone/50 text-limestone hover:bg-limestone hover:text-banyan'
        }`}
      >
        Reserve
        <ChevronDown
          size={12}
          strokeWidth={1.75}
          aria-hidden="true"
          className={`transition-transform duration-500 ease-serenity ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div
        id={panelId}
        role="dialog"
        aria-label="Reserve your stay"
        aria-hidden={!open}
        inert={!open}
        className={`absolute right-0 top-[calc(100%+0.7rem)] z-[70] w-[min(22rem,calc(100vw-2rem))] origin-top-right rounded-[1.25rem] border border-hairline bg-limestone p-4 text-banyan shadow-[0_16px_40px_rgba(27,36,30,0.08)] transition-[opacity,transform] duration-500 ease-serenity sm:w-[min(20rem,calc(100vw-5rem))] sm:rounded-none sm:shadow-none ${
          open
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-1 opacity-0'
        }`}
      >
        <p className="micro-label text-terracotta-ink">Reserve your stay</p>

        <div className="mt-3 grid gap-3">
          <div className="grid gap-3">
            <label className="min-w-0">
              <span className="flex items-center justify-between gap-3">
                <span className="micro-label text-lichen">Check-in</span>
                <span className="text-[0.58rem] text-lichen/70">
                  From {checkInTime}
                </span>
              </span>
              <input
                type="date"
                value={selection.checkIn}
                min={today}
                onChange={(event) => handleCheckIn(event.target.value)}
                aria-label={`Check-in date. From ${checkInTime}`}
                className={fieldControlClass}
              />
            </label>
            <label className="min-w-0">
              <span className="flex items-center justify-between gap-3">
                <span className="micro-label text-lichen">Check-out</span>
                <span className="text-[0.58rem] text-lichen/70">
                  Until {checkOutTime}
                </span>
              </span>
              <input
                type="date"
                value={selection.checkOut}
                min={checkOutMin}
                onChange={(event) => handleCheckOut(event.target.value)}
                aria-label={`Check-out date. Until ${checkOutTime}`}
                className={fieldControlClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
            <label className="relative min-w-0">
              <span className={fieldLabelClass}>Guests</span>
              <select
                value={selection.guests}
                onChange={(event) => handleGuestsChange(Number(event.target.value))}
                aria-label="Number of guests"
                className={`${fieldControlClass} appearance-none pr-6`}
              >
                {guestOptions.map((count) => (
                  <option key={count} value={count}>
                    {count} {count === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-0 text-lichen"
              />
            </label>

            <label className="relative min-w-0">
              <span className={fieldLabelClass}>Room</span>
              <select
                value={selection.roomId}
                onChange={(event) => handleRoomChange(event.target.value)}
                aria-label="Room category"
                className={`${fieldControlClass} appearance-none truncate pr-6`}
              >
                {rooms.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-0 text-lichen"
              />
            </label>
          </div>

          <p className="text-[0.65rem] leading-relaxed text-lichen">
            {formatBookingDate(selection.checkIn)} —{' '}
            {formatBookingDate(selection.checkOut)} · {selection.guests}{' '}
            {selection.guests === 1 ? 'guest' : 'guests'} · {room.name}
          </p>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="group mt-1 inline-flex items-center justify-between gap-3 bg-banyan px-4 py-3 text-[0.64rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 ease-serenity hover:bg-terracotta-ink"
          >
            Reserve on WhatsApp
            <MessageCircle
              size={15}
              strokeWidth={1.6}
              aria-hidden="true"
              className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </div>
  )
}

