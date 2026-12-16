export type PropertyImage = {
  src: string
  alt: string
}

type GlobImageModule = { default: string } | string

const FOLDERS = [
  '2 members',
  '3 members',
  '4 members',
  'balcony',
  'building',
  'campfire sitting',
  'outer sitting',
] as const

export type MediaFolder = (typeof FOLDERS)[number]

const globs = {
  '2 members': import.meta.glob('../assets/nature-nest/2 members/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' }),
  '3 members': import.meta.glob('../assets/nature-nest/3 members/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' }),
  '4 members': import.meta.glob('../assets/nature-nest/4 members/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' }),
  balcony: import.meta.glob('../assets/nature-nest/balcony/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' }),
  building: import.meta.glob('../assets/nature-nest/building/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' }),
  'campfire sitting': import.meta.glob('../assets/nature-nest/campfire sitting/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' }),
  'outer sitting': import.meta.glob('../assets/nature-nest/outer sitting/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' }),
} as const satisfies Record<MediaFolder, Record<string, unknown>>

function fileName(path: string): string {
  const parts = path.split('/')
  return parts[parts.length - 1] ?? path
}

function baseName(path: string): string {
  return fileName(path).replace(/\.[^.]+$/, '')
}

function humanize(name: string): string {
  return name.replace(/[-_]+/g, ' ').trim()
}

function altFor(folder: MediaFolder, path: string): string {
  const label = humanize(baseName(path))
  const context: Record<MediaFolder, string> = {
    '2 members': 'Double Room at Nature Nest In, Auroville',
    '3 members': 'King Room with Balcony at Nature Nest In, Auroville',
    '4 members': 'Family Suite at Nature Nest In, Auroville',
    balcony: 'Private balcony at Nature Nest In, Auroville',
    building: 'Nature Nest In building and grounds, Auroville',
    'campfire sitting': 'Outdoor campfire lounge at Nature Nest In, Auroville',
    'outer sitting': 'Garden seating at Nature Nest In, Auroville',
  }
  return `${context[folder]} - ${label}`
}

function toImages(folder: MediaFolder): PropertyImage[] {
  const entries = Object.entries(globs[folder] as Record<string, GlobImageModule>)
    .sort(([a], [b]) => fileName(a).localeCompare(fileName(b), undefined, { numeric: true }))
  return entries.map(([path, mod]) => ({
    src: typeof mod === 'string' ? mod : (mod as { default: string }).default,
    alt: altFor(folder, path),
  }))
}

function dedupeConsecutive(images: PropertyImage[]): PropertyImage[] {
  const out: PropertyImage[] = []
  for (const img of images) {
    if (out.length === 0 || out[out.length - 1].src !== img.src) out.push(img)
  }
  return out
}

function dedupeBySrc(images: PropertyImage[]): PropertyImage[] {
  const seen = new Set<string>()
  const out: PropertyImage[] = []
  for (const img of images) {
    if (seen.has(img.src)) continue
    seen.add(img.src)
    out.push(img)
  }
  return out
}

export const imagesByFolder: Record<MediaFolder, PropertyImage[]> = {
  '2 members': toImages('2 members'),
  '3 members': toImages('3 members'),
  '4 members': toImages('4 members'),
  balcony: toImages('balcony'),
  building: toImages('building'),
  'campfire sitting': toImages('campfire sitting'),
  'outer sitting': toImages('outer sitting'),
}

export const doubleRoomImages = imagesByFolder['2 members']
export const kingRoomImages = imagesByFolder['3 members']
export const familySuiteImages = imagesByFolder['4 members']
export const balconyImages = imagesByFolder['balcony']
export const buildingImages = imagesByFolder['building']
export const campfireImages = imagesByFolder['campfire sitting']
export const outerSittingImages = imagesByFolder['outer sitting']

/* Curated collections (intentional focal reuse allowed across collections) */
export const heroImages: PropertyImage[] = dedupeConsecutive([
  ...outerSittingImages.slice(0, 1),
  ...buildingImages.slice(0, 1),
  ...balconyImages.slice(0, 1),
  ...outerSittingImages.slice(1, 2),
].filter(Boolean))

export const roomImages: PropertyImage[] = dedupeConsecutive([
  ...doubleRoomImages,
  ...kingRoomImages,
  ...familySuiteImages,
])

export const gardenAndAmenities: PropertyImage[] = dedupeConsecutive([
  ...buildingImages,
  ...balconyImages,
  ...campfireImages,
  ...outerSittingImages,
])

export const allPropertyImages: PropertyImage[] = dedupeBySrc([
  ...heroImages,
  ...roomImages,
  ...gardenAndAmenities,
])


export const propertyImageFolders = FOLDERS






