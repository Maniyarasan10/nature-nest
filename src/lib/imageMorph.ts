import gsap from 'gsap'
import { Flip } from 'gsap/Flip'

gsap.registerPlugin(Flip)

type ImageMorphOptions = {
  from: HTMLImageElement
  to: HTMLImageElement
  duration?: number
  ease?: string
  onComplete?: () => void
}

export type ImageMorph = {
  cancel: () => void
}

function isVisibleRect(rect: DOMRect) {
  return rect.width > 1 && rect.height > 1
}

export function morphImage({
  from,
  to,
  duration = 1.05,
  ease = 'expo.out',
  onComplete,
}: ImageMorphOptions): ImageMorph {
  const fromRect = from.getBoundingClientRect()
  const toRect = to.getBoundingClientRect()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (
    reduced ||
    !from.isConnected ||
    !to.isConnected ||
    !isVisibleRect(fromRect) ||
    !isVisibleRect(toRect)
  ) {
    onComplete?.()
    return { cancel: () => undefined }
  }

  const clone = document.createElement('img')
  clone.src = from.currentSrc || from.src
  clone.alt = ''
  clone.decoding = 'async'
  clone.setAttribute('aria-hidden', 'true')
  clone.setAttribute('data-image-morph', '')
  Object.assign(clone.style, {
    position: 'fixed',
    left: `${fromRect.left}px`,
    top: `${fromRect.top}px`,
    width: `${fromRect.width}px`,
    height: `${fromRect.height}px`,
    maxWidth: 'none',
    maxHeight: 'none',
    margin: '0',
    padding: '0',
    border: '0',
    borderRadius: '0',
    objectFit: 'cover',
    objectPosition: 'center',
    pointerEvents: 'none',
    zIndex: '150',
    transformOrigin: 'top left',
    willChange: 'transform, width, height',
  })

  const fromVisibility = from.style.visibility
  const toVisibility = to.style.visibility

  document.body.appendChild(clone)
  from.style.visibility = 'hidden'
  to.style.visibility = 'hidden'

  let completed = false
  let cancelled = false

  const restore = () => {
    if (from.isConnected) from.style.visibility = fromVisibility
    if (to.isConnected) to.style.visibility = toVisibility
    clone.remove()
  }

  const finish = () => {
    if (completed || cancelled) return
    completed = true
    restore()
    onComplete?.()
  }

  const result = Flip.fit(clone, to, {
    duration,
    ease,
    onComplete: finish,
  })
  const tween =
    result && typeof (result as gsap.core.Tween).kill === 'function'
      ? (result as gsap.core.Tween)
      : null

  if (!tween) finish()

  return {
    cancel: () => {
      if (completed || cancelled) return
      cancelled = true
      tween?.kill()
      restore()
    },
  }
}
