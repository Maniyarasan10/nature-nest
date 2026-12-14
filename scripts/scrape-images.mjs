import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')
const assetsDir = path.join(projectRoot, 'src', 'assets', 'nature-nest')
const dataDir = path.join(projectRoot, 'src', 'data')

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const SOURCES = [
  {
    name: 'agoda',
    url: 'https://www.agoda.com/en-in/nature-nest-in/hotel/pondicherry-in.html',
    referer: 'https://www.agoda.com/',
    galleryButton: /see all photos/i,
  },
  {
    name: 'booking',
    url: 'https://www.booking.com/hotel/in/nature-nest-in.html',
    referer: 'https://www.booking.com/',
    galleryButton: /see all photos|all photos|view gallery/i,
  },
]

const MIN_WIDTH = 600
const MAX_IMAGES = 60
const HASH_DISTANCE = 6

function log(...args) {
  console.log('[scrape]', ...args)
}

function normalizeHtml(html) {
  return html
    .replace(/\\u002F/gi, '/')
    .replace(/\\u0026/gi, '&')
    .replace(/\\u003A/gi, ':')
    .replace(/\\\//g, '/')
    .replace(/&amp;/g, '&')
}

function bookingIdFromPath(pathname) {
  const match = pathname.match(/\/([a-z0-9_-]+)\.(?:jpe?g|png|webp)$/i)
  return match ? match[1] : null
}

function upgradeAgoda(raw) {
  let url
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (!/(^|\.)agoda\.net$/i.test(url.hostname)) return null
  if (!/^\/hotelImages\/.+\.(?:jpe?g|png|webp)$/i.test(url.pathname)) return null
  if (/logo|icon|sprite|flag|favicon|placeholder|transparent/i.test(url.pathname)) return null
  url.protocol = 'https:'
  url.searchParams.set('s', '2048x1536')
  url.hash = ''
  return url.toString()
}

function upgradeBooking(raw) {
  let url
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (!/(^|\.)bstatic\.com$/i.test(url.hostname)) return null
  const match = url.pathname.match(
    /^\/xdata\/images\/hotel\/[^/]+\/([a-z0-9_-]+\.(?:jpe?g|png|webp))$/i,
  )
  if (!match) return null
  if (/logo|icon|sprite|flag|favicon|placeholder|transparent/i.test(url.pathname)) return null
  url.protocol = 'https:'
  url.hostname = 'cf.bstatic.com'
  url.pathname = `/xdata/images/hotel/max3000x3000/${match[1]}`
  url.hash = ''
  return url.toString()
}

function upgradeUrl(raw) {
  return upgradeAgoda(raw) ?? upgradeBooking(raw)
}

function fileKeyFromPath(pathname) {
  const parts = pathname.split('/').filter(Boolean)
  return parts[parts.length - 1] ?? pathname
}

function canonicalKey(upgraded) {
  const url = new URL(upgraded)
  if (/(^|\.)bstatic\.com$/i.test(url.hostname)) {
    return `booking:${bookingIdFromPath(url.pathname) ?? fileKeyFromPath(url.pathname)}`
  }
  return `agoda:${fileKeyFromPath(url.pathname)}`
}

function altKey(url) {
  return fileKeyFromPath(url.pathname)
}

async function dismissConsent(page) {
  const selectors = [
    '#onetrust-accept-btn-handler',
    'button#onetrust-accept-btn-handler',
    'button:has-text("Accept all")',
    'button:has-text("Accept All")',
    'button:has-text("Accept")',
    'button:has-text("I agree")',
    'button:has-text("Got it")',
    '[aria-label="Dismiss sign-in info."]',
    '[data-testid="accept-cookie-banner"]',
    '[data-selenium="cookie-accept"]',
  ]
  for (const selector of selectors) {
    const locator = page.locator(selector).first()
    if ((await locator.count()) === 0) continue
    await locator.click({ timeout: 1500, force: true }).catch(() => {})
  }
}

async function autoScroll(page, rounds = 8) {
  await page.evaluate(async (count) => {
    const step = Math.max(600, Math.floor(window.innerHeight * 0.85))
    for (let index = 0; index < count; index += 1) {
      window.scrollBy(0, step)
      await new Promise((resolve) => setTimeout(resolve, 350))
    }
  }, rounds)
}

async function openGallery(page, buttonPattern) {
  await page.keyboard.press('Escape').catch(() => {})
  const clicked = await page.evaluate((patternSource) => {
    const pattern = new RegExp(patternSource, 'i')
    const candidates = [...document.querySelectorAll('button, a, [role="button"]')]
    const target = candidates.find((element) =>
      pattern.test(`${element.textContent ?? ''} ${element.getAttribute('aria-label') ?? ''}`),
    )
    if (!target) return false
    target.click()
    return true
  }, buttonPattern.source)
  if (!clicked) return false
  await page.waitForTimeout(4000)
  for (let index = 0; index < 14; index += 1) {
    await page.mouse.wheel(0, 1400).catch(() => {})
    await page.waitForTimeout(300)
  }
  await page.evaluate(() => {
    for (const element of document.querySelectorAll('*')) {
      const style = getComputedStyle(element)
      if (!/(auto|scroll)/.test(style.overflowY)) continue
      if (element.scrollHeight <= element.clientHeight + 200) continue
      element.scrollTop = element.scrollHeight
    }
  })
  await page.waitForTimeout(2500)
  return true
}

async function collectDomImages(page, baseUrl) {
  return page.evaluate((base) => {
    const output = []
    const push = (raw, alt) => {
      if (!raw) return
      try {
        output.push({ url: new URL(raw, base).toString(), alt: alt ?? '' })
      } catch {}
    }
    for (const image of document.querySelectorAll('img')) {
      const alt = image.getAttribute('alt') ?? ''
      for (const attribute of [
        'src',
        'data-src',
        'data-original',
        'data-lazy',
        'data-lazy-src',
        'srcset',
        'data-srcset',
      ]) {
        const value = image.getAttribute(attribute)
        if (!value) continue
        if (attribute.includes('srcset')) {
          for (const part of value.split(',')) push(part.trim().split(/\s+/)[0], alt)
        } else {
          push(value, alt)
        }
      }
      if (image.currentSrc) push(image.currentSrc, alt)
    }
    for (const element of document.querySelectorAll('*')) {
      const background = getComputedStyle(element).backgroundImage
      if (!background || background === 'none') continue
      const match = background.match(/url\(["']?(.+?)["']?\)/)
      if (match) push(match[1], element.getAttribute('aria-label') ?? '')
    }
    return output
  }, baseUrl)
}

function extractHtmlUrls(html, sourceName) {
  const rawUrls = [...html.matchAll(/https?:\/\/[^\s"'<>\\]+/gi)].map((match) => match[0])
  const accepted = []
  for (const raw of rawUrls) {
    try {
      const url = new URL(raw)
      if (sourceName === 'agoda') {
        if (!/(^|\.)agoda\.net$/i.test(url.hostname)) continue
        if (!/^\/hotelImages\//i.test(url.pathname)) continue
      } else {
        if (!/(^|\.)bstatic\.com$/i.test(url.hostname)) continue
        if (!/\/images\/hotel\//i.test(url.pathname)) continue
      }
      accepted.push(raw)
    } catch {}
  }
  return accepted
}

async function collectSource(browser, source) {
  const context = await browser.newContext({
    userAgent: UA,
    viewport: { width: 1440, height: 900 },
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    extraHTTPHeaders: { 'Accept-Language': 'en-IN,en;q=0.9' },
  })
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined })
    Object.defineProperty(navigator, 'languages', { get: () => ['en-IN', 'en'] })
  })
  const page = await context.newPage()
  const networkImages = new Set()
  const graphqlImages = []
  const pendingResponses = []
  page.on('response', (response) => {
    try {
      const contentType = response.headers()['content-type'] ?? ''
      if (contentType.startsWith('image/')) networkImages.add(response.url())
      if (!/\/graphql\/property/.test(response.url())) return
      const task = (async () => {
        try {
          const payload = JSON.parse(await response.text())
          const details = payload?.data?.propertyDetailsSearch?.propertyDetails?.[0]
          const images = details?.contentDetail?.contentImages?.hotelImages ?? []
          for (const image of images) {
            const main = image.urls?.find((entry) => entry.key === 'main')?.value
            if (!main) continue
            graphqlImages.push({
              url: main.startsWith('//') ? `https:${main}` : main,
              alt: image.caption ?? '',
              group: image.group ?? '',
            })
          }
        } catch {}
      })()
      pendingResponses.push(task)
    } catch {}
  })

  log(`opening ${source.name}: ${source.url}`)
  try {
    await page.goto(source.url, { waitUntil: 'domcontentloaded', timeout: 90000 })
    await dismissConsent(page)
    await page.waitForTimeout(5000)
    await autoScroll(page)
    const opened = await openGallery(page, source.galleryButton)
    log(`${source.name} gallery open: ${opened}`)
    await autoScroll(page, 4)
  } catch (error) {
    log(`${source.name} navigation issue: ${error.message}`)
  }

  await Promise.allSettled([...pendingResponses])
  log(`${source.name} graphql images: ${graphqlImages.length}`)
  const dom = await collectDomImages(page, source.url).catch(() => [])
  const html = normalizeHtml(await page.content().catch(() => ''))
  const htmlUrls = extractHtmlUrls(html, source.name)

  await context.close()

  const records = []
  const push = (raw, alt, group = '') => {
    const upgraded = upgradeUrl(raw)
    if (upgraded) records.push({ url: upgraded, alt: alt ?? '', group, source: source.name })
  }
  if (source.name === 'agoda') {
    for (const item of graphqlImages) push(item.url, item.alt, item.group)
    for (const item of dom) push(item.url, item.alt)
    for (const url of networkImages) push(url, '')
    for (const url of htmlUrls) push(url, '')
  } else {
    for (const url of htmlUrls) push(url, '')
    for (const item of dom) push(item.url, item.alt)
    for (const url of networkImages) push(url, '')
  }
  log(`${source.name} raw candidates: ${records.length}`)
  return records
}

async function dhash(buffer) {
  const { data } = await sharp(buffer)
    .resize(9, 8, { fit: 'fill' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true })
  let bits = ''
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      bits += data[y * 9 + x] < data[y * 9 + x + 1] ? '1' : '0'
    }
  }
  return BigInt(`0b${bits}`)
}

function hammingDistance(left, right) {
  let value = left ^ right
  let distance = 0
  while (value > 0n) {
    value &= value - 1n
    distance += 1
  }
  return distance
}

async function fetchBuffer(url, referer) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': UA,
      Referer: referer,
      Accept: 'image/avif,image/webp,image/jpeg,image/*',
      'Accept-Language': 'en-IN,en;q=0.9',
    },
    signal: AbortSignal.timeout(45000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return Buffer.from(await response.arrayBuffer())
}

function escapeForSingleQuote(value) {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
}

function cleanCaption(value) {
  return (value ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\s*\+\s*\d+\s+photos?$/i, '')
    .replace(/a balcony of a train with a green floor/i, 'A balcony with green flooring')
    .trim()
}

function buildAlt(record, index) {
  const caption = cleanCaption(record.alt)
  if (caption && /nature nest in/i.test(caption) && caption.length > 12) return caption
  if (caption && caption.length > 2) {
    const generic =
      /^(bedroom|bathroom|room|rooms|view|entrance|facilities|public areas|parking lot|attractions|fireplace)$/i.test(
        caption,
      )
    return generic
      ? `${caption} at Nature Nest In, Auroville — photo ${index}`
      : `${caption} at Nature Nest In, Auroville`
  }
  const group = (record.group ?? '').toLowerCase()
  if (group.includes('room')) return `Room at Nature Nest In, Auroville — photo ${index}`
  if (group.includes('property')) return `Property view at Nature Nest In, Auroville — photo ${index}`
  return `Nature Nest In, Auroville — photo ${index}`
}

function classify(record) {
  const caption = (record.alt ?? '').toLowerCase()
  const group = (record.group ?? '').toLowerCase()
  if (group === 'rooms') return 'rooms'
  if (
    /\b(rooms?|bedrooms?|beds?|bathrooms?|baths?|suites?|interior|curtains?|murals?|wardrobe|sofa|couch|pillows?|nightstand|vanity|shower)\b/.test(
      caption,
    )
  ) {
    return 'rooms'
  }
  return 'amenities'
}

function pickHero(records) {
  const landscape = records.filter((record) => record.width >= 1200 && record.width >= record.height * 1.15)
  const preferred = landscape.filter((record) =>
    /property views|entrance|view|garden|exterior/i.test(`${record.group} ${record.alt}`),
  )
  const pool = preferred.length >= 4 ? preferred : landscape
  if (pool.length >= 4) return pool.slice(0, 4)
  return records.slice(0, 4)
}

function categorize(records) {
  const hero = pickHero(records)
  const heroSet = new Set(hero)
  const rooms = []
  const amenities = []
  for (const record of records) {
    if (heroSet.has(record)) continue
    if (classify(record) === 'rooms') rooms.push(record)
    else amenities.push(record)
  }
  return { hero, rooms, amenities }
}

function renderPropertyImages(records, groups) {
  const lines = []
  for (const record of records) {
    lines.push(
      `import natureNest${String(record.index).padStart(2, '0')} from '../assets/nature-nest/nature-nest-${String(record.index).padStart(2, '0')}.jpg'`,
    )
  }
  lines.push('')
  lines.push('export type PropertyImage = {')
  lines.push('  src: string')
  lines.push('  alt: string')
  lines.push('}')
  lines.push('')
  const renderGroup = (name, items) => {
    lines.push(`export const ${name}: PropertyImage[] = [`)
    for (const item of items) {
      lines.push(`  {`)
      lines.push(`    src: natureNest${String(item.index).padStart(2, '0')},`)
      lines.push(`    alt: '${escapeForSingleQuote(item.alt)}',`)
      lines.push(`  },`)
    }
    lines.push(']')
    lines.push('')
  }
  renderGroup('heroImages', groups.hero)
  renderGroup('roomImages', groups.rooms)
  renderGroup('gardenAndAmenities', groups.amenities)
  lines.push(
    'export const allGalleryImages: PropertyImage[] = [...heroImages, ...roomImages, ...gardenAndAmenities]',
  )
  lines.push('')
  return lines.join('\n')
}

function renderPropertyData() {
  return `export type RoomSpec = {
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
}

export const checkInTime = '12:00 PM'
export const checkOutTime = '11:00 AM'

export const address = {
  line1: 'Near Abri, Kuilapalayam',
  locality: 'Auroville',
  region: 'Pondicherry, Tamil Nadu',
  postalCode: '605101',
  country: 'India',
} as const

export const proximities: Proximity[] = [
  { name: 'Matrimandir, Auroville', distanceKm: 2.6 },
  { name: 'Puducherry Airport (PNY)', distanceKm: 2.79 },
  { name: 'Serenity Beach', distanceKm: 3.93 },
  { name: 'Sri Aurobindo Ashram', distanceKm: 6.38 },
  { name: 'White Town Seaside Promenade', distanceKm: 6.8 },
]

export const rooms: RoomSpec[] = [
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
      'Refrigerator',
      'Free Wi-Fi',
    ],
    maxGuests: '2–4 Guests',
  },
  {
    id: 'king-room-with-balcony',
    name: 'King Room with Balcony',
    sizeSqm: 60,
    sizeSqft: 646,
    view: 'Lush Garden View',
    highlights: [
      'Private Balcony / Terrace',
      'Kitchenette',
      'Dining Table',
      'Free Wi-Fi',
    ],
    maxGuests: '4 Guests',
  },
  {
    id: 'family-suite',
    name: 'Family Suite',
    sizeSqm: 120,
    sizeSqft: 1292,
    view: 'Expansive Garden View',
    highlights: [
      'King + Full Bedding',
      'Private Lounge',
      'Dining Area',
      'Free Wi-Fi',
    ],
    maxGuests: '5–6 Guests',
  },
]

export const amenities: string[] = [
  'Lush tropical garden',
  'Outdoor fireplace & starlit lawn',
  'Artisanal coffee house',
  'Private balcony dining',
  'Free private parking',
  'Airport transfers',
  'Car and bicycle hire',
  'Pet-friendly stays (on request)',
  '24-hour front desk & concierge',
]

export const property = {
  name: 'Nature Nest In',
  address,
  checkInTime,
  checkOutTime,
  proximities,
  rooms,
  amenities,
} as const
`
}

async function main() {
  log('launching chromium')
  const browser = await chromium.launch({
    headless: true,
    args: ['--disable-blink-features=AutomationControlled', '--lang=en-IN'],
  })

  const rawRecords = []
  try {
    for (const source of SOURCES) {
      const records = await collectSource(browser, source)
      rawRecords.push(...records)
    }
  } finally {
    await browser.close()
  }

  const altById = new Map()
  for (const record of rawRecords) {
    if (!record.alt) continue
    try {
      const key = altKey(new URL(record.url))
      if (key && !altById.has(key)) altById.set(key, record.alt)
    } catch {}
  }

  const candidates = []
  const seenKeys = new Set()
  for (const record of rawRecords) {
    let key
    try {
      key = canonicalKey(record.url)
    } catch {
      continue
    }
    if (seenKeys.has(key)) continue
    seenKeys.add(key)
    const resolvedAlt = record.alt || altById.get(altKey(new URL(record.url))) || ''
    candidates.push({ ...record, alt: resolvedAlt })
  }
  log(`unique candidates: ${candidates.length}`)

  await rm(assetsDir, { recursive: true, force: true })
  await mkdir(assetsDir, { recursive: true })
  await mkdir(dataDir, { recursive: true })

  const saved = []
  const hashes = []

  for (const candidate of candidates) {
    if (saved.length >= MAX_IMAGES) break
    if (
      candidate.group === 'Other' ||
      /\b(floor\s*plans?|site\s*plans?|location\s*maps?)\b/i.test(`${candidate.group} ${candidate.alt}`)
    ) {
      log(`skip plan  ${candidate.alt || candidate.group}`)
      continue
    }
    try {
      const buffer = await fetchBuffer(candidate.url, SOURCES.find((s) => s.name === candidate.source)?.referer)
      const metadata = await sharp(buffer).metadata()
      if (!metadata.width || metadata.width < MIN_WIDTH) {
        log(`skip ${metadata.width ?? 0}px  ${candidate.url.slice(0, 90)}`)
        continue
      }
      const hash = await dhash(buffer)
      if (hashes.some((existing) => hammingDistance(existing, hash) <= HASH_DISTANCE)) {
        log(`skip duplicate  ${candidate.url.slice(0, 90)}`)
        continue
      }
      const index = saved.length + 1
      const jpeg = await sharp(buffer)
        .rotate()
        .jpeg({ quality: 88, progressive: true, mozjpeg: true })
        .toBuffer()
      const filename = `nature-nest-${String(index).padStart(2, '0')}.jpg`
      await writeFile(path.join(assetsDir, filename), jpeg)
      hashes.push(hash)
      saved.push({
        index,
        filename,
        alt: buildAlt(candidate, index),
        group: candidate.group,
        source: candidate.source,
        width: metadata.width,
        height: metadata.height,
        bytes: jpeg.length,
        url: candidate.url,
      })
      log(`saved ${filename}  ${metadata.width}x${metadata.height}  ${(jpeg.length / 1024).toFixed(0)}kb  [${candidate.source}]`)
    } catch (error) {
      log(`failed ${candidate.url.slice(0, 90)} — ${error.message}`)
    }
  }

  if (saved.length === 0) {
    throw new Error('No images were downloaded')
  }

  const groups = categorize(saved)
  await writeFile(path.join(dataDir, 'propertyImages.ts'), renderPropertyImages(saved, groups), 'utf8')
  await writeFile(path.join(dataDir, 'propertyData.ts'), renderPropertyData(), 'utf8')

  log(`done — ${saved.length} images`)
  log(`hero: ${groups.hero.length}  rooms: ${groups.rooms.length}  garden/amenities: ${groups.amenities.length}`)
}

main().catch((error) => {
  console.error('[scrape] fatal:', error)
  process.exitCode = 1
})
