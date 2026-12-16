---
name: gsap-choreography
description: Enforces GSAP animation architecture for Nature Nest In: useGSAP() scoped to a container, Lenis+ScrollTrigger ticker sync, SplitText line/word masks, Flip transitions, quickTo momentum, matchMedia for reduced motion/pointer, and serene power3/expo easing.
---

# GSAP Choreography (Nature Nest In)

Use this skill for any animation or scroll interaction work. Motion must feel serene, tactile, and editorial — never bouncy or gimmicky.

## Architecture (required)
- Use `useGSAP()` from `@gsap/react` for all GSAP work in React components.
- Always scope to a container ref: `useGSAP(() => { ... }, { scope: containerRef, dependencies: [...] })`.
- Clean up is automatic via `useGSAP`; do not create orphaned tweens/timelines.
- Register plugins once at module scope where appropriate (`gsap.registerPlugin(ScrollTrigger, SplitText, Flip)`), guarded for SSR/build safety.

## Lenis + ScrollTrigger Sync
- Integrate Lenis with GSAP ticker:
  - `lenis.on('scroll', ScrollTrigger.update)`
  - `gsap.ticker.add((time) => lenis.raf(time * 1000))`
  - `gsap.ticker.lagSmoothing(0)`
- Do **not** use `anticipatePin` with Lenis. Avoid ScrollSmoother when Lenis is present.
- Refresh `ScrollTrigger` after layout/image changes when needed.

## Text Reveals
- Use `SplitText` for headline/prose reveals: `type: "lines,words"` (or `"lines,words,chars"` only when justified).
- Prefer `mask: "lines"` for clean editorial reveals.
- Animate with gentle y/opacity shifts; stagger subtly (e.g. 0.02–0.06).
- Revert splits on cleanup (handled by `useGSAP` context when created inside it).

## Transitions & Interaction
- Use `Flip` for layout/state transitions (gallery, filters, view changes). Capture state, mutate DOM/state, then `Flip.from(state, { ... })`.
- Use `gsap.quickTo()` for pointer/momentum micro-interactions (cursor followers, magnetic/tilt responses) to avoid tween pile-up.
- Keep interactions smooth and restrained; no parallax overload.

## Accessibility & Input Handling
- Wrap scroll/animation setup in `gsap.matchMedia()` (or `gsap.matchMedia()` inside `useGSAP`) to branch by:
  - `(prefers-reduced-motion: reduce)` — disable/simplify motion; show content immediately.
  - `(pointer: fine)` vs `(pointer: coarse)` — only enable hover/mouse-momentum effects on fine pointers.
- Never force motion on users who prefer reduced motion.

## Easing & Timing (strict)
- Default eases: `power3.out` for entrances/UI, `expo.out` for confident reveals, `power2.inOut` for gentle transitions.
- BANNED: `bounce`, `elastic` (unless explicitly requested, which is unlikely), and default `power1` for hero/brand moments.
- Durations: calm and readable (typically 0.6–1.4s for reveals); avoid frantic micro-timings.

## Performance
- Animate transform/opacity only; avoid layout-thrashing properties.
- Use `will-change` sparingly and only when measured necessary.
- Batch/stagger thoughtfully; keep ScrollTrigger counts lean.
- Verify no console errors and that animations don't block interaction or layout.
