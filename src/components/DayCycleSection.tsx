import { useRef, useState } from 'react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { MoveHorizontal } from 'lucide-react'
import { photo } from '../data/curatedImages'
import type { PropertyImage } from '../data/propertyImages'

type DayMood = {
  id: string
  index: string
  time: string
  title: string
  shortTitle: string
  ritual: string
  place: string
  note: string
  concierge: string
  progress: number
  primary: PropertyImage
  secondary: PropertyImage
  theme: {
    background: string
    ink: string
    muted: string
    line: string
    surface: string
    accent: string
    sun: string
  }
}

const moods: DayMood[] = [
  {
    id: 'dawn',
    index: '01',
    time: '06:30',
    title: 'Dawn Mist & Matrimandir Silence',
    shortTitle: 'Dawn',
    ritual: 'First light',
    place: 'Matrimandir · 2.6 km',
    note: 'The garden is still wet with dew. A pale mist sits between the trees until the sun finds the red earth.',
    concierge:
      'Leave at first light for Matrimandir. The ride is short; the gardens are quietest early. Carry a light layer and keep the morning unhurried.',
    progress: 0,
    primary: photo(13),
    secondary: photo(14),
    theme: {
      background: '#e9e6dc',
      ink: '#1b241e',
      muted: '#5b655d',
      line: 'rgba(27, 36, 30, 0.13)',
      surface: 'rgba(246, 242, 234, 0.58)',
      accent: '#8f4a34',
      sun: '#c99a6b',
    },
  },
  {
    id: 'banyan',
    index: '02',
    time: '10:30',
    title: 'Banyan Shade & Artisanal Coffee',
    shortTitle: 'Banyan',
    ritual: 'Slow coffee',
    place: 'The garden house · on-site',
    note: 'Coffee arrives from the garden house. The banyan holds its shade while the day warms around the edges.',
    concierge:
      'Ask for the filter brew and take it into the banyan shade. The balcony tables are best before the afternoon heat settles.',
    progress: 4 / 14,
    primary: photo(26),
    secondary: photo(6),
    theme: {
      background: '#ebe4d5',
      ink: '#1b241e',
      muted: '#5b655d',
      line: 'rgba(27, 36, 30, 0.12)',
      surface: 'rgba(246, 242, 234, 0.52)',
      accent: '#8f4a34',
      sun: '#b56547',
    },
  },
  {
    id: 'golden',
    index: '03',
    time: '16:30',
    title: 'Golden Hour on Serenity Beach',
    shortTitle: 'Golden hour',
    ritual: 'Salt air',
    place: 'Serenity Beach · 3.93 km',
    note: 'The coast softens as the light drops. Sea air, warm sand, and the long shadows that come before evening.',
    concierge:
      'Ask the desk to arrange a car around 16:00. Serenity Beach is a short drive away; stay for the low light, then return before dinner.',
    progress: 10 / 14,
    primary: photo(17),
    secondary: photo(23),
    theme: {
      background: '#dcc3a9',
      ink: '#2a241c',
      muted: 'rgba(42, 36, 28, 0.67)',
      line: 'rgba(42, 36, 28, 0.16)',
      surface: 'rgba(246, 242, 234, 0.3)',
      accent: '#8f4a34',
      sun: '#b56547',
    },
  },
  {
    id: 'fireside',
    index: '04',
    time: '20:30',
    title: 'Outdoor Fireplace & Starlit Lawn',
    shortTitle: 'Fireside',
    ritual: 'Firelight',
    place: 'The lawn · on-site',
    note: 'The fire is lit and the garden goes quiet. Coffee lasts a little longer; the sky feels farther away than it is.',
    concierge:
      'The fireplace is the evening’s centre. Ask the front desk for a blanket and a late coffee; the starlit lawn is yours after dinner.',
    progress: 1,
    primary: photo(40),
    secondary: photo(10),
    theme: {
      background: '#1b241e',
      ink: '#f6f2ea',
      muted: 'rgba(246, 242, 234, 0.62)',
      line: 'rgba(246, 242, 234, 0.18)',
      surface: 'rgba(246, 242, 234, 0.06)',
      accent: '#d6a06b',
      sun: '#d6a06b',
    },
  },
]

const ARC_START = 0.07
const ARC_SPAN = 0.86
const ARC_VIEW_HEIGHT = 340
const ARC_BASE_Y = 300
const ARC_CURVE_DROP = 680
const ARC_PATH = 'M 70 300 Q 500 -40 930 300'

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const getArcPoint = (progress: number) => {
  const t = clamp(progress, 0, 1)
  return {
    x: ARC_START * 100 + ARC_SPAN * 100 * t,
    y:
      ((ARC_BASE_Y - ARC_CURVE_DROP * t * (1 - t)) / ARC_VIEW_HEIGHT) *
      100,
  }
}

const nearestMood = (progress: number) =>
  moods.reduce(
    (nearest, mood, index) =>
      Math.abs(mood.progress - progress) <
      Math.abs(moods[nearest].progress - progress)
        ? index
        : nearest,
    0,
  )

export function DayCycleSection() {
  const arcRef = useRef<HTMLDivElement>(null)
  const activePointerRef = useRef<number | null>(null)
  const scrubProgressRef = useRef<number | null>(null)
  const startPointRef = useRef<{ x: number; y: number } | null>(null)
  const didScrubRef = useRef(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [scrubProgress, setScrubProgress] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)

  const activeMood = moods[activeIndex] ?? moods[0]
  const progress = scrubProgress ?? activeMood.progress
  const sunPoint = getArcPoint(progress)

  const themeStyle = {
    '--day-bg': activeMood.theme.background,
    '--day-ink': activeMood.theme.ink,
    '--day-muted': activeMood.theme.muted,
    '--day-line': activeMood.theme.line,
    '--day-surface': activeMood.theme.surface,
    '--day-accent': activeMood.theme.accent,
    '--day-sun': activeMood.theme.sun,
  } as CSSProperties

  const selectMood = (index: number) => {
    setActiveIndex(index)
    setScrubProgress(null)
    scrubProgressRef.current = null
  }

  const progressFromPointer = (clientX: number) => {
    const rect = arcRef.current?.getBoundingClientRect()
    if (!rect) return 0
    const xPercent = ((clientX - rect.left) / rect.width) * 100
    return clamp(
      (xPercent / 100 - ARC_START) / ARC_SPAN,
      0,
      1,
    )
  }

  const previewFromPointer = (clientX: number) => {
    const nextProgress = progressFromPointer(clientX)
    scrubProgressRef.current = nextProgress
    setScrubProgress(nextProgress)
    setActiveIndex(nearestMood(nextProgress))
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    arcRef.current?.setPointerCapture(event.pointerId)
    activePointerRef.current = event.pointerId
    startPointRef.current = { x: event.clientX, y: event.clientY }
    didScrubRef.current = false
    setDragging(true)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== event.pointerId) return

    if (!didScrubRef.current) {
      const start = startPointRef.current
      if (!start) return
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5) {
        return
      }
      didScrubRef.current = true
    }

    previewFromPointer(event.clientX)
  }

  const endScrub = (
    event: ReactPointerEvent<HTMLDivElement>,
    cancelled = false,
  ) => {
    if (activePointerRef.current !== event.pointerId) return

    if (!cancelled && !didScrubRef.current) {
      previewFromPointer(event.clientX)
    }

    const finalProgress = cancelled
      ? scrubProgressRef.current
      : (scrubProgressRef.current ?? progressFromPointer(event.clientX))
    if (finalProgress !== null) setActiveIndex(nearestMood(finalProgress))

    activePointerRef.current = null
    scrubProgressRef.current = null
    startPointRef.current = null
    didScrubRef.current = false
    setScrubProgress(null)
    setDragging(false)

    if (arcRef.current?.hasPointerCapture(event.pointerId)) {
      arcRef.current.releasePointerCapture(event.pointerId)
    }
  }

  const handleArcKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    let nextIndex = activeIndex

    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      nextIndex = Math.max(0, activeIndex - 1)
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      nextIndex = Math.min(moods.length - 1, activeIndex + 1)
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = moods.length - 1
    } else {
      return
    }

    event.preventDefault()
    selectMood(nextIndex)
  }

  return (
    <section
      id="day-cycle"
      aria-labelledby="day-cycle-heading"
      data-day-cycle
      style={themeStyle}
      className="relative overflow-hidden border-y border-[var(--day-line)] bg-[var(--day-bg)] text-[var(--day-ink)] transition-colors duration-1000 ease-serenity"
    >
      <p className="sr-only" aria-live="polite">
        {activeMood.time}. {activeMood.title}. {activeMood.concierge}
      </p>

      <div className="editorial-container py-section">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
          <p className="micro-label text-[var(--day-accent)] transition-colors duration-1000 lg:col-span-2">
            Daily rhythm
          </p>
          <div className="lg:col-span-6 lg:col-start-3">
            <h2
              id="day-cycle-heading"
              data-reveal
              className="max-w-[14ch] text-display-2 text-[var(--day-ink)] transition-colors duration-1000"
            >
              One garden, four turns of light.
            </h2>
          </div>
          <div className="lg:col-span-3 lg:col-start-10 lg:pt-3">
            <p
              data-reveal
              className="text-lede text-[var(--day-ink)] transition-colors duration-1000"
            >
              Move the solar dial from first light to fireside. The tint, the
              photographs, and the concierge&apos;s notes change with it.
            </p>
            <p
              data-reveal
              className="mt-5 text-sm leading-relaxed text-[var(--day-muted)] transition-colors duration-1000"
            >
              A suggestion, not a schedule. The house is happiest when the day
              keeps its own pace.
            </p>
          </div>
        </div>

        <div className="mt-14 lg:mt-20">
          <div className="flex items-center justify-between gap-6">
            <p className="micro-label text-[var(--day-muted)] transition-colors duration-1000">
              Solar arc
            </p>
            <p className="micro-label flex items-center gap-2 text-[var(--day-muted)] transition-colors duration-1000">
              <MoveHorizontal size={13} strokeWidth={1.5} aria-hidden="true" />
              Drag or click
            </p>
          </div>

          <div
            ref={arcRef}
            role="slider"
            tabIndex={0}
            aria-label="Solar arc: choose a time of day"
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={moods.length - 1}
            aria-valuenow={activeIndex}
            aria-valuetext={`${activeMood.time}, ${activeMood.title}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(event) => endScrub(event)}
            onPointerCancel={(event) => endScrub(event, true)}
            onKeyDown={handleArcKeyDown}
            className={`relative mt-4 h-[178px] touch-pan-y select-none sm:h-[210px] lg:h-[252px] ${
              dragging ? 'cursor-grabbing' : 'cursor-ew-resize'
            }`}
          >
            <svg
              viewBox="0 0 1000 340"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="300"
                x2="1000"
                y2="300"
                stroke="var(--day-line)"
                strokeWidth="1"
                strokeDasharray="2 10"
                vectorEffect="non-scaling-stroke"
                className="transition-[stroke] duration-1000"
              />
              <path
                d={ARC_PATH}
                fill="none"
                stroke="var(--day-line)"
                strokeWidth="1.4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="transition-[stroke] duration-1000"
              />
              <path
                d={ARC_PATH}
                fill="none"
                pathLength={1}
                stroke="var(--day-accent)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset={1 - progress}
                vectorEffect="non-scaling-stroke"
                style={{
                  transition: dragging
                    ? 'none'
                    : 'stroke-dashoffset 700ms var(--ease-serenity), stroke 1000ms var(--ease-serenity)',
                }}
              />
            </svg>

            {moods.map((mood, index) => {
              const point = getArcPoint(mood.progress)
              const isActive = index === activeIndex

              return (
                <span
                  key={mood.id}
                  aria-hidden="true"
                  className={`absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background-color,transform,box-shadow] duration-700 ease-serenity ${
                    isActive
                      ? 'scale-150 bg-[var(--day-accent)] ring-4 ring-[var(--day-surface)]'
                      : 'bg-[var(--day-muted)]'
                  }`}
                  style={{ left: `${point.x}%`, top: `${point.y}%` }}
                />
              )
            })}

            <div
              aria-hidden="true"
              data-solar-sun
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${sunPoint.x}%`,
                top: `${sunPoint.y}%`,
                transition: dragging
                  ? 'none'
                  : 'left 700ms var(--ease-serenity), top 700ms var(--ease-serenity)',
              }}
            >
              <span className="relative block h-9 w-9 sm:h-11 sm:w-11">
                <span className="absolute -inset-3 rounded-full border border-current opacity-25" />
                <span className="absolute inset-0 rounded-full border border-current opacity-45" />
                <span className="absolute inset-[3px] rounded-full bg-[var(--day-sun)] transition-colors duration-1000" />
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 border-y border-[var(--day-line)] sm:grid-cols-4">
            {moods.map((mood, index) => {
              const isActive = index === activeIndex

              return (
                <button
                  key={mood.id}
                  type="button"
                  data-day-mood={mood.id}
                  aria-pressed={isActive}
                  aria-controls="day-cycle-detail"
                  aria-label={`${mood.time}, ${mood.title}`}
                  onClick={() => selectMood(index)}
                  onFocus={() => selectMood(index)}
                  className="group relative border-b border-[var(--day-line)] px-3 py-4 text-left transition-[background-color,border-color] duration-700 ease-serenity last:border-b-0 hover:bg-[var(--day-surface)] focus-visible:bg-[var(--day-surface)] sm:border-b-0 sm:border-r sm:last:border-r-0 sm:px-4 sm:py-5"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-px origin-left bg-[var(--day-accent)] transition-transform duration-700 ease-serenity ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                  <span
                    className={`micro-label block tabular-nums transition-colors duration-700 ${
                      isActive
                        ? 'text-[var(--day-accent)]'
                        : 'text-[var(--day-muted)]'
                    }`}
                  >
                    {mood.time}
                  </span>
                  <span
                    className={`mt-1 block truncate font-sans text-[clamp(1.05rem,1.5vw,1.45rem)] font-medium leading-none transition-colors duration-700 ${
                      isActive
                        ? 'text-[var(--day-ink)]'
                        : 'text-[var(--day-muted)]'
                    }`}
                  >
                    {mood.shortTitle}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div
          id="day-cycle-detail"
          data-reveal
          className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-8"
        >
          <div className="relative lg:col-span-4">
            <div className="grid">
              {moods.map((mood, index) => {
                const isActive = index === activeIndex

                return (
                  <div
                    key={mood.id}
                    data-day-caption={mood.id}
                    aria-hidden={!isActive}
                    className={`col-start-1 row-start-1 transition-[opacity,transform] duration-700 ease-serenity ${
                      isActive
                        ? 'translate-y-0 opacity-100'
                        : 'pointer-events-none translate-y-2 opacity-0'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4 border-t border-[var(--day-line)] pt-4 transition-colors duration-1000">
                      <p className="micro-label text-[var(--day-accent)] transition-colors duration-1000">
                        {mood.ritual}
                      </p>
                      <p className="micro-label tabular-nums text-[var(--day-muted)] transition-colors duration-1000">
                        {mood.index} / 04
                      </p>
                    </div>

                    <p className="mt-8 font-sans text-[clamp(4.5rem,8.4vw,8rem)] font-medium leading-none tracking-[-0.045em] tabular-nums text-[var(--day-ink)] transition-colors duration-1000">
                      {mood.time}
                    </p>

                    <h3 className="mt-7 max-w-[15ch] text-title text-[var(--day-ink)] transition-colors duration-1000">
                      {mood.title}
                    </h3>

                    <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--day-muted)] transition-colors duration-1000">
                      {mood.note}
                    </p>

                    <div className="mt-8 border-t border-[var(--day-line)] pt-5 transition-colors duration-1000">
                      <p className="micro-label text-[var(--day-muted)] transition-colors duration-1000">
                        Concierge note
                      </p>
                      <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--day-ink)] transition-colors duration-1000">
                        {mood.concierge}
                      </p>
                      <p className="micro-label mt-5 text-[var(--day-muted)] transition-colors duration-1000">
                        {mood.place}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <figure>
              <div className="relative">
                <div className="relative aspect-[16/11] overflow-hidden border border-[var(--day-line)] bg-[var(--day-surface)] transition-colors duration-1000">
                  {moods.map((mood, index) => {
                    const isActive = index === activeIndex

                    return (
                      <div
                        key={mood.id}
                        data-day-photo={mood.id}
                        aria-hidden={!isActive}
                        className={`absolute inset-0 transition-[opacity,transform] duration-1000 ease-serenity ${
                          isActive
                            ? 'scale-100 opacity-100'
                            : 'scale-[1.025] opacity-0'
                        }`}
                      >
                        <img
                          src={mood.primary.src}
                          alt={mood.primary.alt}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )
                  })}

                  <div className="absolute bottom-4 right-4 w-[38%] border-4 border-[var(--day-bg)] bg-[var(--day-bg)] transition-colors duration-1000 sm:bottom-6 sm:right-6">
                    <div className="relative aspect-[4/5] overflow-hidden">
                      {moods.map((mood, index) => {
                        const isActive = index === activeIndex

                        return (
                          <div
                            key={mood.id}
                            aria-hidden={!isActive}
                            className={`absolute inset-0 transition-[opacity,transform] duration-1000 ease-serenity ${
                              isActive
                                ? 'scale-100 opacity-100'
                                : 'scale-[1.03] opacity-0'
                            }`}
                          >
                            <img
                              src={mood.secondary.src}
                              alt={mood.secondary.alt}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-[var(--day-line)] pt-3 transition-colors duration-1000">
                  <span className="micro-label text-[var(--day-muted)] transition-colors duration-1000">
                    {activeMood.place}
                  </span>
                  <span className="micro-label tabular-nums text-[var(--day-muted)] transition-colors duration-1000">
                    Property study · {activeMood.index} / 04
                  </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
