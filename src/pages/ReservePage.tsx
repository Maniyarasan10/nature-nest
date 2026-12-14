import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowUpRight,
  CalendarDays,
  MessageCircle,
  Phone,
} from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { TransitionLink } from '../components/TransitionLink'
import { useBooking } from '../components/booking-context'
import { estimateNote, roomNightlyEstimates } from '../data/bookingData'
import { photo } from '../data/curatedImages'
import {
  address,
  checkInTime,
  checkOutTime,
  rooms,
} from '../data/propertyData'
import { contact, routes } from '../data/site'
import {
  addDaysToInput,
  formatInr,
  isValidDateInput,
  maxGuestsForRoom,
  nightlyEstimateForRoom,
  nightsBetween,
  todayInputValue,
} from '../lib/booking'

const fieldClass =
  'mt-2 block h-11 w-full border-b border-hairline bg-transparent font-sans text-xl tabular-nums text-banyan outline-none transition-colors duration-300 focus:border-banyan'

export function ReservePage() {
  const { openBooking } = useBooking()
  const [searchParams] = useSearchParams()
  const roomParam = searchParams.get('room')
  const initialRoomId = rooms.some((room) => room.id === roomParam)
    ? (roomParam as string)
    : rooms[0].id
  const [roomId, setRoomId] = useState(initialRoomId)
  const [guests, setGuests] = useState(() =>
    Math.min(2, maxGuestsForRoom(initialRoomId)),
  )
  const [checkIn, setCheckIn] = useState(() =>
    addDaysToInput(todayInputValue(), 1),
  )
  const [checkOut, setCheckOut] = useState(() =>
    addDaysToInput(todayInputValue(), 3),
  )
  const submitRef = useRef<HTMLButtonElement>(null)
  const image = photo(25)
  const today = todayInputValue()
  const selectedRoom =
    rooms.find((room) => room.id === roomId) ?? rooms[0]
  const guestLimit = maxGuestsForRoom(roomId)
  const nights = nightsBetween(checkIn, checkOut)
  const nightly = nightlyEstimateForRoom(roomId)
  const roomEstimate = roomNightlyEstimates[roomId] ?? nightly

  const handleCheckIn = (value: string) => {
    setCheckIn(value)
    if (isValidDateInput(value) && checkOut <= value) {
      setCheckOut(addDaysToInput(value, 2))
    }
  }

  const handleRoom = (value: string) => {
    setRoomId(value)
    setGuests((guestCount) => Math.min(guestCount, maxGuestsForRoom(value)))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isValidDateInput(checkIn) || !isValidDateInput(checkOut)) return

    openBooking({
      selection: { checkIn, checkOut, guests, roomId },
      trigger: submitRef.current,
    })
  }

  return (
    <>
      <PageHero
        index="05"
        eyebrow="Direct Inquiry"
        title="Tell us when you'd like to arrive."
        intro="No booking engine between you and the garden. Send your dates, choose a room, and the house will reply with availability and the final rate."
        note="Inquiries are received by the 24-hour front desk. No payment is taken on this page."
        meta={['Direct to the house', '24-hour front desk', 'Airport transfers', 'Pet-friendly on request']}
        image={image}
        imageCaption="The property · Auroville"
      />

      <section className="py-section">
        <div className="editorial-container">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <p className="micro-label text-terracotta-ink">Your stay</p>
              <h2 className="mt-5 max-w-[14ch] text-display-2 text-banyan">
                Dates, room, and a note.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-lichen">
                Share the shape of your stay. The desk will confirm availability,
                taxes, and any special arrangements directly by phone or WhatsApp.
              </p>

              <form onSubmit={handleSubmit} data-reserve-form className="mt-10">
                <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
                  <label className="block">
                    <span className="micro-label text-lichen">Arrive</span>
                    <input
                      type="date"
                      value={checkIn}
                      min={today}
                      onChange={(event) => handleCheckIn(event.target.value)}
                      required
                      data-reserve-date="arrive"
                      className={fieldClass}
                    />
                  </label>

                  <label className="block">
                    <span className="micro-label text-lichen">Depart</span>
                    <input
                      type="date"
                      value={checkOut}
                      min={addDaysToInput(checkIn, 1)}
                      onChange={(event) => setCheckOut(event.target.value)}
                      required
                      data-reserve-date="depart"
                      className={fieldClass}
                    />
                  </label>

                  <label className="block">
                    <span className="micro-label text-lichen">Room</span>
                    <select
                      value={roomId}
                      onChange={(event) => handleRoom(event.target.value)}
                      data-reserve-room
                      className={fieldClass}
                    >
                      {rooms.map((room) => (
                        <option key={room.id} value={room.id}>
                          {room.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="micro-label text-lichen">Guests</span>
                    <select
                      value={guests}
                      onChange={(event) => setGuests(Number(event.target.value))}
                      className={fieldClass}
                    >
                      {Array.from({ length: guestLimit }, (_, index) => index + 1).map(
                        (guestCount) => (
                          <option key={guestCount} value={guestCount}>
                            {guestCount} {guestCount === 1 ? 'guest' : 'guests'}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                </div>

                <div className="mt-9 flex flex-col gap-5 border-t border-hairline pt-6 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="micro-label text-lichen">Indicative from</p>
                    <p className="mt-2 font-sans text-3xl font-medium leading-none tabular-nums text-banyan">
                      {formatInr(roomEstimate)}
                      <span className="ml-2 font-sans text-xs font-normal tracking-normal tabular-nums text-lichen">
                        / night · {nights} {nights === 1 ? 'night' : 'nights'}
                      </span>
                    </p>
                    <p className="mt-2 max-w-sm font-sans text-xs leading-relaxed tabular-nums text-lichen">
                      {selectedRoom.maxGuests} · {selectedRoom.sizeSqm} m² ·{' '}
                      {selectedRoom.view}
                    </p>
                  </div>

                  <button
                    ref={submitRef}
                    type="submit"
                    className="group inline-flex items-center justify-between gap-5 bg-banyan px-5 py-4 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 ease-serenity hover:bg-terracotta-ink"
                  >
                    Begin inquiry
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </button>
                </div>

                <p className="mt-5 max-w-lg text-xs leading-relaxed text-lichen/80">
                  {estimateNote}
                </p>
              </form>

              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-hairline pt-6">
                <TransitionLink
                  to={routes.suites}
                  className="group inline-flex items-center gap-2 text-sm text-banyan"
                >
                  <span className="border-b border-hairline pb-1 transition-colors duration-500 group-hover:border-banyan">
                    Compare the rooms
                  </span>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-terracotta transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </TransitionLink>
                <TransitionLink
                  to={routes.gallery}
                  className="group inline-flex items-center gap-2 text-sm text-banyan"
                >
                  <span className="border-b border-hairline pb-1 transition-colors duration-500 group-hover:border-banyan">
                    See the photographs
                  </span>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-terracotta transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </TransitionLink>
              </div>
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <div className="border border-hairline bg-travertine/45 p-6 sm:p-7">
                <p className="micro-label text-terracotta-ink">
                  Direct concierge
                </p>
                <a
                  href={contact.phoneHref}
                  className="mt-4 inline-flex items-center gap-2.5 font-sans font-medium tabular-nums text-[clamp(1.55rem,2.4vw,2.1rem)] leading-none text-banyan transition-colors duration-500 hover:text-terracotta-ink"
                >
                  {contact.phoneDisplay}
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </a>
                <a
                  href={`https://wa.me/${contact.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm text-lichen transition-colors duration-500 hover:text-banyan"
                >
                  <MessageCircle
                    size={14}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  Message on WhatsApp
                </a>

                <div className="mt-7 border-t border-hairline pt-5">
                  <p className="micro-label flex items-center gap-2 text-lichen">
                    <CalendarDays
                      size={13}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    Arrival & departure
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-banyan">
                    Check-in from {checkInTime}
                    <br />
                    Check-out until {checkOutTime}
                  </p>
                </div>

                <address className="mt-6 border-t border-hairline pt-5 text-sm not-italic leading-relaxed text-lichen">
                  {address.line1}
                  <br />
                  {address.locality}, {address.region} {address.postalCode}
                </address>

                <p className="mt-6 flex items-start gap-2 text-sm leading-relaxed text-banyan">
                  <Phone
                    size={14}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-terracotta"
                  />
                  24-hour front desk, airport transfers, car and bicycle hire.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
