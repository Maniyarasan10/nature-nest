import type { ComponentPropsWithoutRef, MouseEvent as ReactMouseEvent } from 'react'
import { usePageTransition } from './page-transition-context'
import type { PageTransitionOptions } from './page-transition-context'

type TransitionLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {
  to: string
  label?: string
  transitionOptions?: PageTransitionOptions
}

export function TransitionLink({
  to,
  label,
  transitionOptions,
  onClick,
  target,
  download,
  ...props
}: TransitionLinkProps) {
  const { transitionTo, startTransition } = usePageTransition()

  const handleClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (target && target !== '_self') ||
      download
    ) {
      return
    }

    event.preventDefault()
    if (label) startTransition(to, label)
    else transitionTo(to, transitionOptions)
  }

  return <a {...props} href={to} target={target} download={download} onClick={handleClick} />
}
