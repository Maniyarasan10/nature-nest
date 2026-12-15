import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react'
import { bookingAddOns } from '../data/bookingData'
import type { BookingAddOnId } from '../data/bookingData'
import { doubleRoomImages, kingRoomImages, familySuiteImages } from '../data/propertyImages'
import type { PropertyImage } from '../data/propertyImages'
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
  formatInr,
  isValidDateInput,
  maxGuestsForRoom,
  nightlyEstimateForRoom,
  nightsBetween,
  todayInputValue,
} from '../lib/booking'
import type { BookingPrefill } from '../lib/booking'
import { useSmoothScroll } from './smooth-scroll-context'

type BookingModalProps = {
  open: boolean
  initialSelection?: BookingPrefill
  trigger: HTMLElement | null
  onClose: () => void
}

type BookingContact = {
  name: string
  email: string
  phone: string
  notes: string
}

type ContactErrors = Partial<Record<'name' | 'email' | 'phone', string>>

const steps = ['Your stay', 'Details', 'Review'] as const

const roomPreviews: Record<string, PropertyImage> = {
  'double-room': doubleRoomImages[0],
  'king-room-with-balcony': kingRoomImages[0],
  'family-suite': familySuiteImages[0],
}

const emptyContact = (): BookingContact => ({
  name: '',
  email: '',
  phone: '',
  notes: '',
})

const fieldClass =
  'mt-1 block h-9 w-full border-b border-hairline bg-transparent font-sans text-lg leading-none tabular-nums text-banyan outline-none transition-colors duration-300 focus:border-banyan'

const secondaryButtonClass =
  'inline-flex items-center justify-center gap-2 border border-hairline px-4 py-3.5 text-[0.66rem] font-medium uppercase tracking-[0.18em] text-banyan transition-colors duration-500 ease-serenity hover:border-banyan hover:text-terracotta-ink'

const primaryButtonClass =
  'group flex items-center justify-between gap-5 bg-banyan px-5 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 ease-serenity hover:bg-terracotta-ink'

const createReference = () => {
  const stamp = new Date().toISOString().slice(2, 10).replaceAll('-', '')
  const code = Math.floor(1000 + Math.random() * 9000)
  return `NNI-${stamp}-${code}`
}

export function BookingModal({
  open,
  initialSelection,
  trigger,
  onClose,
}: BookingModalProps) {
  const { lenis } = useSmoothScroll()
  const [selection, setSelection] = useState(() =>
    createBookingSelection(initialSelection),
  )
  const [addOns, setAddOns] = useState<BookingAddOnId[]>([])
  const [contactDetails, setContactDetails] = useState<BookingContact>(emptyContact)
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [reference, setReference] = useState('')
  const [errors, setErrors] = useState<ContactErrors>({})
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  const room = rooms.find((entry) => entry.id === selection.roomId) ?? rooms[0]
  const roomPreview = roomPreviews[room.id] ?? doubleRoomImages[0]
  const nights = nightsBetween(selection.checkIn, selection.checkOut)
  const nightlyEstimate = nightlyEstimateForRoom(room.id)
  const selectedAddOns = useMemo(
    () => bookingAddOns.filter((addOn) => addOns.includes(addOn.id)),
    [addOns],
  )
  const addOnTotal = selectedAddOns.reduce((total, addOn) => total + addOn.price, 0)
  const estimatedTotal = nightlyEstimate * nights + addOnTotal
  const guestOptions = Array.from(
    { length: maxGuestsForRoom(selection.roomId) },
    (_, index) => index + 1,
  )

  useEffect(() => {
    if (!open) return

    previousFocusRef.current =
      trigger ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null)
    const previousOverflow = document.body.style.overflow
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80)

    document.body.style.overflow = 'hidden'
    lenis?.stop()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      )
      if (!focusable || focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      lenis?.start()
      window.setTimeout(
        () => (trigger ?? previousFocusRef.current)?.focus(),
        0,
      )
    }
  }, [open, lenis, onClose, trigger])

  const handleCheckIn = (value: string) => {
    if (!isValidDateInput(value)) return
    setSelection((current) => ({
      ...current,
      checkIn: value,
      checkOut:
        value < current.checkOut ? current.checkOut : addDaysToInput(value, 1),
    }))
  }

  const handleCheckOut = (value: string) => {
    if (!isValidDateInput(value)) return
    setSelection((current) => ({
      ...current,
      checkOut:
        value <= current.checkIn ? addDaysToInput(current.checkIn, 1) : value,
    }))
  }

  const handleRoomChange = (roomId: string) => {
    setSelection((current) => ({
      ...current,
      roomId,
      guests: Math.min(current.guests, maxGuestsForRoom(roomId)),
    }))
  }

  const toggleAddOn = (id: BookingAddOnId) => {
    setAddOns((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id],
    )
  }

  const updateContact = (field: keyof BookingContact, value: string) => {
    setContactDetails((current) => ({ ...current, [field]: value }))
    if (field !== 'notes') {
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  const validateContact = () => {
    const nextErrors: ContactErrors = {}
    if (!contactDetails.name.trim()) {
      nextErrors.name = 'Please share your name.'
    }
    const digits = contactDetails.phone.replace(/\D/g, '')
    if (!digits) {
      nextErrors.phone = 'A phone or WhatsApp number is required.'
    } else if (digits.length < 7) {
      nextErrors.phone = 'Please check the phone number.'
    }
    if (
      contactDetails.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactDetails.email.trim())
    ) {
      nextErrors.email = 'Please check the email address.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const continueToDetails = () => setStep(1)

  const continueToReview = () => {
    if (!validateContact()) return
    setStep(2)
  }

  const confirmRequest = () => {
    setReference(createReference())
    setSubmitted(true)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step !== 2) return
    confirmRequest()
  }

    const addOnSummary = selectedAddOns.length ? ` Extras: ${selectedAddOns.map((a) => a.label).join(', ')}.` : ''
  const directMessage = `Hello Nature Nest In, I would like to request a stay${reference ? ` (${reference})` : ''}.\nRoom: ${room.name}\nCheck-in: ${formatBookingDate(selection.checkIn)} (from ${checkInTime})\nCheck-out: ${formatBookingDate(selection.checkOut)} (until ${checkOutTime})\nGuests: ${selection.guests}\nNights: ${nights}\nIndicative estimate: ${formatInr(estimatedTotal)}.${addOnSummary}${contactDetails.name ? `\nName: ${contactDetails.name}` : ''}${contactDetails.notes.trim() ? `\nNotes: ${contactDetails.notes.trim()}` : ''}`
  const whatsappHref = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(directMessage)}`

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-[140] ${
        open ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-banyan/55 transition-opacity duration-500 md:backdrop-blur-[2px] ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-dialog-title"
        className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[36rem] flex-col border-l border-hairline bg-limestone shadow-none transition-transform duration-700 ease-serenity ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="hairline-b flex items-center justify-between gap-4 px-5 py-4 sm:px-7">
          <div>
            <p className="micro-label text-terracotta-ink">Direct reservation</p>
            <h2
              id="booking-dialog-title"
              className="mt-1.5 font-display text-xl leading-none text-banyan"
            >
              Nature Nest In
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close reservation"
            className="hairline inline-flex h-10 w-10 items-center justify-center text-banyan transition-colors duration-500 hover:border-banyan hover:text-terracotta-ink"
          >
            <X size={17} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">
            {!submitted ? (
              <div className="relative h-28 overflow-hidden border-b border-hairline bg-travertine">
                <img
                  key={roomPreview.src}
                  src={roomPreview.src}
                  alt=""
                  className="drawer-preview-enter h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-banyan/75 via-banyan/10 to-transparent"
                />
                <p className="micro-label absolute bottom-3.5 left-5 text-limestone/80 sm:left-7">
                  {room.name} · {room.view}
                </p>
              </div>
            ) : null}

            {!submitted ? (
              <div className="border-b border-hairline px-5 py-4 sm:px-7">
                <ol
                  className="grid grid-cols-3 gap-2"
                  aria-label="Reservation progress"
                >
                  {steps.map((label, index) => {
                    const complete = index < step
                    const current = index === step
                    return (
                      <li
                        key={label}
                        aria-current={current ? 'step' : undefined}
                        className="min-w-0"
                      >
                        <span
                          className={`block h-px w-full transition-colors duration-500 ${
                            complete || current ? 'bg-terracotta' : 'bg-hairline'
                          }`}
                        />
                        <span
                          className={`mt-2 flex items-center gap-1.5 text-[0.58rem] uppercase tracking-[0.14em] tabular-nums ${
                            current ? 'text-banyan' : 'text-lichen/70'
                          }`}
                        >
                          {complete ? (
                            <Check size={11} strokeWidth={2} aria-hidden="true" />
                          ) : (
                            String(index + 1).padStart(2, '0')
                          )}
                          <span className="truncate">{label}</span>
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </div>
            ) : null}

            <div className="px-5 pb-9 pt-6 sm:px-7">
              {submitted ? (
                <div>
                  <span className="hairline inline-flex h-11 w-11 items-center justify-center text-terracotta-ink">
                    <Check size={19} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <p className="micro-label mt-5 text-terracotta-ink">
                    Reservation request received
                  </p>
                  <h3 className="mt-3 max-w-[13ch] text-display-3 text-banyan">
                    Your request is in.
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-lichen">
                    Your reference is{' '}
                    <span className="font-medium text-banyan">{reference}</span>.
                    The concierge will confirm availability and the final rate
                    directly. No card details were taken.
                  </p>

                  <dl className="mt-7 border-y border-hairline">
                    <div className="flex items-start justify-between gap-6 border-b border-hairline py-4">
                      <dt className="micro-label pt-1 text-lichen">Stay</dt>
                      <dd className="text-right">
                        <span className="block font-display text-2xl leading-none text-banyan">
                          {room.name}
                        </span>
                        <span className="mt-1.5 block text-[0.68rem] tabular-nums text-lichen">
                          {selection.guests}{' '}
                          {selection.guests === 1 ? 'guest' : 'guests'} ·{' '}
                          {nights} {nights === 1 ? 'night' : 'nights'}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 border-b border-hairline py-4">
                      <dt className="micro-label pt-1 text-lichen">Dates</dt>
                      <dd className="text-right font-sans text-xl font-medium leading-tight tabular-nums text-banyan">
                        {formatBookingDate(selection.checkIn)}
                        <br />
                        {formatBookingDate(selection.checkOut)}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 py-4">
                      <dt className="micro-label pt-1 text-lichen">Estimate</dt>
                      <dd className="text-right font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
                        {formatInr(estimatedTotal)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 grid gap-2 sm:grid-cols-2">
                    <a
                      href={contact.phoneHref}
                      className={secondaryButtonClass}
                    >
                      <Phone size={14} strokeWidth={1.5} aria-hidden="true" />
                      Call concierge
                    </a>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={secondaryButtonClass}
                    >
                      <MessageCircle
                        size={14}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      WhatsApp
                    </a>
                  </div>

                  <p className="mt-5 text-xs leading-relaxed tabular-nums text-lichen/80">
                    Check-in {checkInTime} · Check-out {checkOutTime} · All times
                    are IST.
                  </p>
                </div>
              ) : step === 0 ? (
                <div>
                  <p className="micro-label text-terracotta-ink">Step 01</p>
                  <h3 className="mt-3 max-w-[13ch] text-display-3 text-banyan">
                    Shape the stay.
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-lichen">
                    Choose your dates and room. Rates below are indicative; the
                    property confirms the final tariff directly.
                  </p>

                  <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-6">
                    <label className="block">
                      <span className="flex items-center justify-between gap-2">
                        <span className="micro-label text-lichen">Check-in</span>
                        <span className="text-[0.58rem] text-lichen/80">
                          From {checkInTime}
                        </span>
                      </span>
                      <input
                        type="date"
                        value={selection.checkIn}
                        min={todayInputValue()}
                        onChange={(event) => handleCheckIn(event.target.value)}
                        className={`${fieldClass} [color-scheme:light]`}
                      />
                    </label>

                    <label className="block">
                      <span className="flex items-center justify-between gap-2">
                        <span className="micro-label text-lichen">
                          Check-out
                        </span>
                        <span className="text-[0.58rem] text-lichen/80">
                          Until {checkOutTime}
                        </span>
                      </span>
                      <input
                        type="date"
                        value={selection.checkOut}
                        min={addDaysToInput(selection.checkIn, 1)}
                        onChange={(event) => handleCheckOut(event.target.value)}
                        className={`${fieldClass} [color-scheme:light]`}
                      />
                    </label>

                    <label className="relative block">
                      <span className="micro-label text-lichen">Guests</span>
                      <select
                        value={selection.guests}
                        onChange={(event) =>
                          setSelection((current) => ({
                            ...current,
                            guests: Number(event.target.value),
                          }))
                        }
                        className={`${fieldClass} appearance-none pr-6`}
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

                    <label className="relative block">
                      <span className="micro-label text-lichen">Room</span>
                      <select
                        value={selection.roomId}
                        onChange={(event) =>
                          handleRoomChange(event.target.value)
                        }
                        className={`${fieldClass} appearance-none pr-6`}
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

                  <div className="mt-7 flex items-start justify-between gap-6 bg-travertine/55 px-4 py-4">
                    <div>
                      <p className="micro-label tabular-nums text-lichen">
                        {nights} {nights === 1 ? 'night' : 'nights'} ·{' '}
                        {room.maxGuests}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed tabular-nums text-lichen">
                        {room.sizeSqm} m² · {room.view}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
                        {formatInr(nightlyEstimate)}
                      </p>
                      <p className="mt-1.5 text-[0.62rem] text-lichen">
                        per night, indicative
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed tabular-nums text-lichen/80">
                    Check-in {checkInTime} · Check-out {checkOutTime}. Earlier
                    arrival can be requested with the concierge.
                  </p>
                </div>
              ) : step === 1 ? (
                <div>
                  <p className="micro-label text-terracotta-ink">Step 02</p>
                  <h3 className="mt-3 max-w-[13ch] text-display-3 text-banyan">
                    A few details.
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-lichen">
                    A direct line for the concierge, then any small rituals worth
                    preparing before you arrive.
                  </p>

                  <div className="mt-7 grid gap-6 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="micro-label text-lichen">Your name</span>
                      <input
                        type="text"
                        value={contactDetails.name}
                        onChange={(event) =>
                          updateContact('name', event.target.value)
                        }
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'booking-name-error' : undefined}
                        className={fieldClass}
                      />
                      {errors.name ? (
                        <span
                          id="booking-name-error"
                          className="mt-2 block text-xs text-terracotta-ink"
                        >
                          {errors.name}
                        </span>
                      ) : null}
                    </label>

                    <label className="block">
                      <span className="micro-label text-lichen">
                        Phone / WhatsApp
                      </span>
                      <input
                        type="tel"
                        value={contactDetails.phone}
                        onChange={(event) =>
                          updateContact('phone', event.target.value)
                        }
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={
                          errors.phone ? 'booking-phone-error' : undefined
                        }
                        className={fieldClass}
                      />
                      {errors.phone ? (
                        <span
                          id="booking-phone-error"
                          className="mt-2 block text-xs text-terracotta-ink"
                        >
                          {errors.phone}
                        </span>
                      ) : null}
                    </label>

                    <label className="block">
                      <span className="micro-label text-lichen">
                        Email <span className="normal-case">(optional)</span>
                      </span>
                      <input
                        type="email"
                        value={contactDetails.email}
                        onChange={(event) =>
                          updateContact('email', event.target.value)
                        }
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'booking-email-error' : undefined
                        }
                        className={fieldClass}
                      />
                      {errors.email ? (
                        <span
                          id="booking-email-error"
                          className="mt-2 block text-xs text-terracotta-ink"
                        >
                          {errors.email}
                        </span>
                      ) : null}
                    </label>
                  </div>

                  <fieldset className="mt-8 border-t border-hairline pt-6">
                    <legend className="micro-label text-terracotta-ink">
                      Considered extras
                    </legend>
                    <div className="mt-4 grid gap-3">
                      {bookingAddOns.map((addOn) => {
                        const checked = addOns.includes(addOn.id)
                        return (
                          <label
                            key={addOn.id}
                            className={`flex cursor-pointer items-start gap-3 border px-4 py-3.5 transition-colors duration-300 ${
                              checked
                                ? 'border-banyan bg-travertine/45'
                                : 'border-hairline hover:border-banyan/45'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAddOn(addOn.id)}
                              className="mt-1 h-3.5 w-3.5 shrink-0 accent-terracotta"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="flex items-start justify-between gap-4">
                                <span className="text-sm font-medium text-banyan">
                                  {addOn.label}
                                </span>
                                <span className="shrink-0 text-xs tabular-nums text-lichen">
                                  {formatInr(addOn.price)}
                                </span>
                              </span>
                              <span className="mt-1 block text-xs leading-relaxed text-lichen">
                                {addOn.detail} {addOn.unit}.
                              </span>
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>

                  <label className="mt-6 block border-t border-hairline pt-6">
                    <span className="micro-label text-lichen">
                      Notes for the concierge{' '}
                      <span className="normal-case">(optional)</span>
                    </span>
                    <textarea
                      value={contactDetails.notes}
                      onChange={(event) =>
                        updateContact('notes', event.target.value)
                      }
                      rows={3}
                      placeholder="Arrival time, dietary notes, a pet's name…"
                      className="mt-2 block w-full resize-none border border-hairline bg-transparent px-3.5 py-3 text-sm leading-relaxed text-banyan outline-none transition-colors duration-300 placeholder:text-lichen/55 focus:border-banyan"
                    />
                  </label>
                </div>
              ) : (
                <div>
                  <p className="micro-label text-terracotta-ink">Step 03</p>
                  <h3 className="mt-3 max-w-[13ch] text-display-3 text-banyan">
                    Review the request.
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-lichen">
                    One last look. Sending this reserves nothing on your card;
                    the concierge confirms availability and the final rate.
                  </p>

                  <dl className="mt-7 border-y border-hairline">
                    <div className="flex items-start justify-between gap-6 border-b border-hairline py-4">
                      <dt className="micro-label pt-1 text-lichen">Room</dt>
                      <dd className="text-right">
                        <span className="block font-display text-2xl leading-none text-banyan">
                          {room.name}
                        </span>
                        <span className="mt-1.5 block text-[0.68rem] tabular-nums text-lichen">
                          {selection.guests}{' '}
                          {selection.guests === 1 ? 'guest' : 'guests'} ·{' '}
                          {room.sizeSqm} m²
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 border-b border-hairline py-4">
                      <dt className="micro-label pt-1 text-lichen">Check-in</dt>
                      <dd className="text-right">
                        <span className="block font-sans text-xl font-medium leading-none tabular-nums text-banyan">
                          {formatBookingDate(selection.checkIn)}
                        </span>
                        <span className="mt-1.5 block text-[0.68rem] text-lichen">
                          From {checkInTime}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 border-b border-hairline py-4">
                      <dt className="micro-label pt-1 text-lichen">Check-out</dt>
                      <dd className="text-right">
                        <span className="block font-sans text-xl font-medium leading-none tabular-nums text-banyan">
                          {formatBookingDate(selection.checkOut)}
                        </span>
                        <span className="mt-1.5 block text-[0.68rem] text-lichen">
                          Until {checkOutTime}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 border-b border-hairline py-4">
                      <dt className="micro-label pt-1 text-lichen">Guest</dt>
                      <dd className="text-right">
                        <span className="block text-sm text-banyan">
                          {contactDetails.name}
                        </span>
                        <span className="mt-1 block text-[0.68rem] text-lichen">
                          {contactDetails.phone}
                          {contactDetails.email
                            ? ` · ${contactDetails.email}`
                            : ''}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 py-4">
                      <dt className="micro-label pt-1 text-lichen">Estimate</dt>
                      <dd className="text-right">
                        <span className="block font-sans text-2xl font-medium leading-none tabular-nums text-banyan">
                          {formatInr(estimatedTotal)}
                        </span>
                        <span className="mt-1.5 block text-[0.68rem] tabular-nums text-lichen">
                          {nights} {nights === 1 ? 'night' : 'nights'} at{' '}
                          {formatInr(nightlyEstimate)}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  {selectedAddOns.length > 0 ? (
                    <div className="mt-5">
                      <p className="micro-label text-lichen">Extras</p>
                      <ul className="mt-3 space-y-2">
                        {selectedAddOns.map((addOn) => (
                          <li
                            key={addOn.id}
                            className="flex items-center justify-between gap-4 text-sm text-banyan"
                          >
                            <span>{addOn.label}</span>
                            <span className="tabular-nums text-lichen">
                              {formatInr(addOn.price)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {contactDetails.notes.trim() ? (
                    <div className="mt-5 border-t border-hairline pt-5">
                      <p className="micro-label text-lichen">Notes</p>
                      <p className="mt-2 text-sm leading-relaxed text-banyan">
                        {contactDetails.notes}
                      </p>
                    </div>
                  ) : null}

                  <div className="mt-6 bg-travertine/55 px-4 py-4 text-xs leading-relaxed text-lichen">
                    Indicative estimate only. Applicable taxes, availability, and
                    the final tariff are confirmed directly. No payment is taken
                    on this website.
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="hairline-t bg-limestone px-5 py-4 sm:px-7">
            {submitted ? (
              <button
                type="button"
                onClick={onClose}
                className="group flex w-full items-center justify-between gap-5 bg-banyan px-5 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-500 ease-serenity hover:bg-terracotta-ink"
              >
                Return to the house
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => setStep((current) => Math.max(0, current - 1))}
                      className={`${secondaryButtonClass} shrink-0`}
                      aria-label="Go back one step"
                    >
                      <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  ) : null}

                  {step === 0 ? (
                    <button
                      type="button"
                      onClick={continueToDetails}
                      className={`${primaryButtonClass} flex-1`}
                    >
                      Continue to details
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </button>
                  ) : step === 1 ? (
                    <button
                      type="button"
                      onClick={continueToReview}
                      className={`${primaryButtonClass} flex-1`}
                    >
                      Review the request
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={confirmRequest}
                      className={`${primaryButtonClass} flex-1`}
                    >
                      Confirm request
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-500 ease-serenity group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </button>
                  )}
                </div>
                <p className="mt-3 text-center text-[0.68rem] tabular-nums text-lichen/80">
                  Check-in {checkInTime} · Check-out {checkOutTime} · No payment
                  taken online
                </p>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

