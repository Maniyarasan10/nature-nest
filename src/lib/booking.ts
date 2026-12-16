import {
  fallbackNightlyEstimate,
  roomNightlyEstimates,
} from '../data/bookingData'
import { rooms } from '../data/propertyData'

export type BookingSelection = {
  checkIn: string
  checkOut: string
  guests: number
  roomId: string
}

export type BookingPrefill = Partial<BookingSelection>

const pad = (value: number) => String(value).padStart(2, '0')

export const toDateInputValue = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const parseDateInput = (value: string) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const addDays = (date: Date, days: number) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export const todayInputValue = () => toDateInputValue(new Date())

export const addDaysToInput = (value: string, days: number) => {
  const date = parseDateInput(value)
  if (Number.isNaN(date.getTime())) {
    return toDateInputValue(addDays(new Date(), days))
  }
  return toDateInputValue(addDays(date, days))
}

export const isValidDateInput = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  return !Number.isNaN(parseDateInput(value).getTime())
}

export const formatBookingDate = (value: string) => {
  if (!isValidDateInput(value)) return 'Select date'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parseDateInput(value))
}

export const nightsBetween = (checkIn: string, checkOut: string) => {
  if (!isValidDateInput(checkIn) || !isValidDateInput(checkOut)) return 1
  const start = parseDateInput(checkIn).getTime()
  const end = parseDateInput(checkOut).getTime()
  return Math.max(1, Math.round((end - start) / 86_400_000))
}

export const maxGuestsForRoom = (roomId: string) => {
  const room = rooms.find((entry) => entry.id === roomId) ?? rooms[0]
  const capacities = room.maxGuests.match(/\d+/g)
  return Number(capacities?.[capacities.length - 1] ?? 2)
}

export const suggestedRoomIdForGuests = (guests: number) => {
  const count = Math.max(1, Math.round(guests))
  const exact = rooms.find((room) => maxGuestsForRoom(room.id) >= count)
  return (exact ?? rooms[rooms.length - 1] ?? rooms[0]).id
}

export const nightlyEstimateForRoom = (roomId: string) =>
  roomNightlyEstimates[roomId] ?? fallbackNightlyEstimate

export const formatInr = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

export const createBookingSelection = (
  prefill: BookingPrefill = {},
): BookingSelection => {
  const today = todayInputValue()
  const requestedCheckIn =
    prefill.checkIn && isValidDateInput(prefill.checkIn)
      ? prefill.checkIn
      : addDaysToInput(today, 1)
  const checkIn = requestedCheckIn >= today ? requestedCheckIn : addDaysToInput(today, 1)
  const requestedCheckOut =
    prefill.checkOut && isValidDateInput(prefill.checkOut)
      ? prefill.checkOut
      : addDaysToInput(checkIn, 2)
  const checkOut =
    requestedCheckOut > checkIn ? requestedCheckOut : addDaysToInput(checkIn, 2)
  const requestedGuests = Number.isFinite(prefill.guests)
    ? Math.round(prefill.guests ?? 2)
    : 2
  const roomId =
    prefill.roomId && rooms.some((room) => room.id === prefill.roomId)
      ? prefill.roomId
      : suggestedRoomIdForGuests(requestedGuests)
  const guestLimit = maxGuestsForRoom(roomId)
  const guests = Math.min(Math.max(requestedGuests, 1), guestLimit)

  return { checkIn, checkOut, guests, roomId }
}
