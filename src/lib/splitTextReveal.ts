import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(SplitText)

type SplitRevealOptions = {
  delay?: number
  duration?: number
  lineStagger?: number
  wordStagger?: number
  scroll?: boolean
  start?: string
}

export function createSplitReveal(
  targets: gsap.DOMTarget,
  {
    delay = 0,
    duration = 1.2,
    lineStagger = 0.08,
    wordStagger = 0.014,
    scroll = false,
    start = 'top 84%',
  }: SplitRevealOptions = {},
) {
  const splits = gsap.utils.toArray<HTMLElement>(targets).map((target) =>
    SplitText.create(target, {
      type: 'lines,words',
      mask: 'lines',
      autoSplit: true,
      aria: 'auto',
      linesClass: 'split-line',
      wordsClass: 'split-word',
      onSplit: (self) => {
        const timeline = gsap.timeline({
          delay,
          ...(scroll
            ? {
                scrollTrigger: {
                  trigger: target,
                  start,
                  once: true,
                },
              }
            : {}),
        })

        timeline
          .from(
            self.lines,
            {
              yPercent: 112,
              duration,
              stagger: lineStagger,
              ease: 'expo.out',
            },
            0,
          )
          .from(
            self.words,
            {
              yPercent: 12,
              opacity: 0,
              duration: duration * 0.72,
              stagger: wordStagger,
              ease: 'power3.out',
            },
            0,
          )

        return timeline
      },
    }),
  )

  return () => {
    splits.forEach((split) => split.revert())
  }
}
