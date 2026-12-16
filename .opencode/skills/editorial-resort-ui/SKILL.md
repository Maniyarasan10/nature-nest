---
name: editorial-resort-ui
description: Enforces the Nature Nest In editorial luxury UI system for Auroville/Pondicherry: warm limestone palette, hairline borders, Instrument Serif/Lora/Hanken Grotesk typography, and responsive desktop/mobile layouts.
---

# Editorial Resort UI (Nature Nest In)

Use this skill when building or refining any page, section, or component for the Nature Nest In site.

## Brand Direction
- Aesthetic: Auroville architectural modernism meets quiet coastal luxury (Aman/Six Senses/Kinfolk). Unhurried, tactile, editorial. No generic SaaS templates.
- Location context: Near Abri, Kuilapalayam, Auroville, Pondicherry 605101.

## Color Palette (strict)
- Canvas: Warm Auroville Limestone `#F6F2EA`
- Secondary surface: Sun-Baked Travertine `#EBE4D5`
- Primary ink: Deep Banyan Charcoal `#1B241E`
- Muted ink: Lichen & Moss `#5B655D`
- Accent: Auroville Laterite Terracotta `#B56547`
- Accent 2: Aged Brass `#9E7B4F`
- Borders/dividers: `1px` hairline `rgba(27, 36, 30, 0.14)`

### Banned
- Pure `#000000` and pure `#FFFFFF`
- Neon colors, SaaS glassmorphism cards, heavy drop shadows (`shadow-xl` or similar)
- Rounded "pill SaaS" UI patterns; prefer sharp/soft editorial geometry

## Typography
- Display headings: `Instrument Serif` (regular & italic). Tight tracking `-0.025em`, `line-height: 0.92–1.05`. Use for hero/section titles and pull quotes.
- Editorial prose: `Lora`, `17px–18px`, `line-height: 1.75`, max width `62ch`.
- UI / nav / specs / numerals: `Hanken Grotesk` with `font-variant-numeric: tabular-nums`. Micro-labels uppercase with `letter-spacing: 0.16em`.

## Layout & Responsiveness
- Mobile-first. Design for 360px up to large desktop (1440px).
- Use fluid spacing (clamp) and grid/flex; avoid fixed heights that break on mobile.
- Touch targets >= 44px. Maintain generous whitespace and clear visual hierarchy.
- Images must use responsive aspect ratios (`aspect-ratio` / object-fit cover) and never distort.
- Keep content anchored to verified property facts (rooms, distances, check-in/out, amenities) from `AGENTS.md`.
- Mobile scroll performance: do not compete Lenis with native mobile scroll (Lenis only on desktop fine pointers). No continuous scrub/parallax or `backdrop-blur` overlays on mobile/coarse pointers; use lightweight entrance-only `transform`/`opacity` motion. Avoid global `will-change`; apply only at `md+` when measured.
- Hero availability bar (`<768px`): compact (`py-2.5 px-3`, short fields, tight 2-col grid), essential fields only (Check-in, Check-out, Guests, primary Reserve action), `tabular-nums`, no wrap/overflow at 375px; preserve full desktop layout at `md+`.

## Component Rules
- Buttons/links: understated, hairline or solid terracotta/charcoal; clear hover/focus states (color/underline/translate) with accessible contrast.
- Cards/sections: flat surfaces, 1px borders, no heavy shadows; use spacing and type scale for depth.
- Forms: minimal, labeled, accessible; match palette and type system.
- Always preserve semantic HTML and visible focus outlines.

## Implementation Notes
- Prefer Tailwind utilities mapped to CSS custom properties for the palette.
- Reuse existing tokens/patterns in the codebase before adding new ones.
- Do not add decorative emojis or gratuitous animation; motion is handled by the GSAP choreography skill.
