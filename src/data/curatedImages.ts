import { allGalleryImages, allPropertyImages } from './propertyImages'
import type { PropertyImage } from './propertyImages'

const fallback = allPropertyImages[0]

export function photo(number: number): PropertyImage {
  const marker = new RegExp(`photo ${number}$`)
  return allPropertyImages.find((image) => marker.test(image.alt)) ?? fallback
}

export function photoByAlt(pattern: RegExp): PropertyImage {
  return allPropertyImages.find((image) => pattern.test(image.alt)) ?? fallback
}

export function galleryIndex(image: PropertyImage): number {
  return allGalleryImages.indexOf(image)
}
