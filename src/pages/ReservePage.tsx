import { PageHero } from '../components/PageHero'
import { ReserveSection } from '../components/ReserveSection'
import { booking } from '../data/site'
import { address, checkInTime, checkOutTime } from '../data/propertyData'
import { balconyImages, outerSittingImages } from '../data/propertyImages'
import { formatLongDate, parseISODate, toISODate } from '../utils/date'

type ReservePageProps = {
  room?: string
  checkIn?: string
  checkOut?: string
  guests?: string
}

type FieldProps = {
  id: string
  label: string
  type?: string
  name: string
  defaultValue?: string
  min?: string
  placeholder?: string
  required?: boolean
}

function Field({
  id,
  label,
  type = 'text',
  name,
  defaultValue,
  min,
  placeholder,
  required,
}: FieldProps) {
  return (
    <label className="block">
      <span className="micro-label text-lichen">{label}</span>
      <input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue}
        min={min}
        placeholder={placeholder}
        required={required}
        className="mt-3 w-full border-b border-hairline bg-transparent pb-3 font-sans text-[0.95rem] text-banyan outline-none transition-colors duration-300 placeholder:text-banyan/30 focus:border-terracotta"
      />
    </label>
  )
}

export function ReservePage({ room, checkIn, checkOut, guests }: ReservePageProps) {
  const today = toISODate(new Date())
  const parsedCheckIn = parseISODate(checkIn)
  const parsedCheckOut = parseISODate(checkOut)
  const checkInValue = parsedCheckIn ? toISODate(parsedCheckIn) : ''
  const checkOutValue = parsedCheckOut ? toISODate(parsedCheckOut) : ''
  const guestValue = guests ?? '2'
  const roomValue = room ?? ''

  const image = balconyImages[0] ?? outerSittingImages[0]

  return (
    <>
      <PageHero
        kicker="Reserve"
        title={
          <>
            A quiet stay,
            <br />
            <span className="italic">arranged personally.</span>
          </>
        }
        lede="We keep reservations simple and human. Share your dates and we’ll confirm availability, the right room, and the small details that make an arrival easy."
        image={image}
        note="Direct with the house"
        align="left"
      />

      <section className="bg-limestone py-section" aria-labelledby="reserve-form-heading">
        <div className="editorial-container">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <p className="micro-label text-terracotta-ink">The details</p>
              <h2
                id="reserve-form-heading"
                data-reveal
                className="mt-6 max-w-[12ch] text-display-2 text-banyan"
              >
                Begin your stay.
              </h2>
              <p data-reveal className="mt-8 max-w-[34rem] text-lichen">
                Tell us when you’d like to arrive, and we’ll take it from there. For
                same-day stays or special arrangements, a call or WhatsApp is quickest.
              </p>

              <div className="mt-12 space-y-8 border-t border-hairline pt-8">
                <div>
                  <p className="micro-label text-lichen">Call / WhatsApp</p>
                  <a
                    href={`tel:${booking.phoneTel}`}
                    className="mt-3 inline-block font-display text-[1.75rem] leading-none tracking-[-0.02em] text-banyan transition-colors duration-300 hover:text-terracotta sm:text-[2rem]"
                  >
                    {booking.phoneDisplay}
                  </a>
                </div>
                <div>
                  <p className="micro-label text-lichen">Email</p>
                  <a
                    href={`mailto:${booking.email}`}
                    className="mt-3 inline-block font-sans text-[0.95rem] text-banyan underline decoration-banyan/25 underline-offset-4 transition-colors duration-300 hover:text-terracotta hover:decoration-terracotta/40"
                  >
                    {booking.email}
                  </a>
                </div>
                <div className="grid grid-cols-1 gap-6 pt-2 min-[420px]:grid-cols-2 min-[420px]:gap-8">
                  <div>
                    <p className="micro-label text-lichen">Check-in</p>
                    <p className="mt-3 font-sans text-[0.95rem] tabular-nums text-banyan">
                      {checkInTime}
                    </p>
                  </div>
                  <div>
                    <p className="micro-label text-lichen">Check-out</p>
                    <p className="mt-3 font-sans text-[0.95rem] tabular-nums text-banyan">
                      {checkOutTime}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="micro-label text-lichen">Address</p>
                  <p className="mt-3 max-w-[20rem] font-sans text-[0.9rem] leading-relaxed text-banyan">
                    {address.line1}, {address.locality}, {address.region} {address.postalCode}
                  </p>
                </div>
                {parsedCheckIn && parsedCheckOut && parsedCheckOut > parsedCheckIn && (
                  <p className="font-sans text-[0.78rem] tracking-[0.04em] text-lichen" aria-live="polite">
                    Selected: {formatLongDate(parsedCheckIn)} — {formatLongDate(parsedCheckOut)}
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <form
                className="hairline bg-travertine/40 p-6 sm:p-10"
                action={`mailto:${booking.email}`}
                method="post"
                encType="text/plain"
              >
                <div className="grid gap-8 sm:grid-cols-2">
                  <Field id="name" name="name" label="Full name" placeholder="Your name" required />
                  <Field id="phone" name="phone" label="Phone / WhatsApp" type="tel" placeholder="+91" required />
                  <Field id="check-in" name="checkIn" label="Check-in" type="date" defaultValue={checkInValue} min={today} required />
                  <Field id="check-out" name="checkOut" label="Check-out" type="date" defaultValue={checkOutValue} min={checkInValue || today} required />
                  <label className="block">
                    <span className="micro-label text-lichen">Guests</span>
                    <select
                      id="guests"
                      name="guests"
                      defaultValue={guestValue}
                      onChange={(e) => {
                        const count = Number(e.target.value)
                        const roomSelect = e.currentTarget.form?.elements.namedItem('room') as HTMLSelectElement | null
                        if (!roomSelect) return
                        const suggested = count <= 2 ? 'double-room' : count === 3 ? 'king-room-with-balcony' : 'family-suite'
                        roomSelect.value = suggested
                      }}
                      className="mt-3 w-full border-b border-hairline bg-transparent pb-3 font-sans text-[0.95rem] text-banyan outline-none transition-colors duration-300 focus:border-terracotta"
                    >
                      {['1', '2', '3', '4', '5', '6'].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === '1' ? 'guest' : 'guests'}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="micro-label text-lichen">Preferred room</span>
                    <select
                      id="room"
                      name="room"
                      defaultValue={roomValue || (Number(guestValue) <= 2 ? 'double-room' : Number(guestValue) === 3 ? 'king-room-with-balcony' : 'family-suite')}
                      className="mt-3 w-full border-b border-hairline bg-transparent pb-3 font-sans text-[0.95rem] text-banyan outline-none transition-colors duration-300 focus:border-terracotta"
                    >
                      <option value="">No preference</option>
                      <option value="double-room">Double Room</option>
                      <option value="king-room-with-balcony">King Room with Balcony</option>
                      <option value="family-suite">Family Suite</option>
                    </select>
                    <span className="mt-2 block font-sans text-[0.68rem] leading-relaxed text-lichen/80">Suggested from guest count. You can change it.</span>
                  </label>
                </div>
                <label className="mt-8 block">
                  <span className="micro-label text-lichen">A note (optional)</span>
                  <textarea
                    id="note"
                    name="note"
                    rows={4}
                    placeholder="Arrival time, special requests, anything we should know."
                    className="mt-3 w-full resize-y border-b border-hairline bg-transparent pb-3 font-sans text-[0.95rem] text-banyan outline-none transition-colors duration-300 placeholder:text-banyan/30 focus:border-terracotta"
                  />
                </label>
                <div className="mt-10 flex flex-wrap items-center gap-6">
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center bg-banyan px-8 py-4 font-sans text-[0.72rem] font-medium uppercase tracking-[0.18em] text-limestone transition-colors duration-300 hover:bg-terracotta sm:w-auto"
                  >
                    Send enquiry
                  </button>
                  <p className="max-w-[18rem] font-sans text-[0.72rem] leading-relaxed text-lichen">
                    This opens your email app with the details filled in. No payment is taken here.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <ReserveSection />
    </>
  )
}


