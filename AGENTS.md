# AGENTS.md — Nature Nest In (Auroville & Pondicherry Boutique Sanctuary)

## Project Overview
A bespoke, editorial luxury boutique stay web experience for **Nature Nest In**, nestled near Abri in Kuilapalayam, Auroville, Pondicherry (Tamil Nadu 605101).
- **Design Direction:** Auroville architectural modernism meets quiet coastal serenity—inspired by Aman, Six Senses, and Auroville's red-earth/lime-plaster craftsmanship. Unhurried, tactile, editorial, and completely free of generic SaaS/AI templates.
- **Verified Property Facts:**
  - **Location:** Near Abri, Kuilapalayam, Auroville, Pondicherry 605101
  - **Key Proximities:** ~2.6 km to Matrimandir (Auroville), 2.79 km to Puducherry Airport (PNY), 3.93 km to Serenity Beach, 6.38 km to Sri Aurobindo Ashram, 6.8 km to White Town Seaside Promenade
  - **Check-in / Check-out:** Check-in from 12:00 PM · Check-out until 11:00 AM
  - **Accommodations (3 Signature Categories):**
    1. *Double Room* (60 m² / 646 sq. ft., Nature View, Private Balcony, Dining Area, Air Conditioning, Refrigerator, Free Wi-Fi, Max 2–4 Guests)
    2. *King Room with Balcony* (60 m² / 646 sq. ft., Lush Garden View, Private Balcony/Terrace, Kitchenette & Dining Table, Max 4 Guests)
    3. *Family Suite* (120 m² / 1,292 sq. ft., Expansive Garden View, King + Full Bedding, Private Lounge & Dining Area, Max 5–6 Guests)
  - **Signature Amenities:** Lush tropical garden, outdoor fireplace & starlit lawn, artisanal coffee house, private balcony dining, free private parking, airport transfers, car/bicycle hire, pet-friendly stays (on request), 24-hour front desk & concierge.

## Tech Stack & Commands
- **Framework:** React (Vite) + TypeScript (strict mode)
- **Styling:** Tailwind CSS + CSS custom properties for fluid typography and editorial spacing
- **Motion:** GSAP (`gsap`, `ScrollTrigger`, `@gsap/react`) + Lenis smooth scroll
- **Commands:**
  - Install: `npm install`
  - Dev server: `npm run dev`
  - Typecheck & Build: `npm run build`
  - Lint: `npm run lint`

## Anti-AI Aesthetic & UI Rules (Strictly Enforced)
1. **Color Palette (Auroville Red Earth, Limestone & Tropical Canopy):**
   - Primary Canvas: Warm Auroville Limestone (`#F6F2EA`)
   - Secondary Surface: Sun-Baked Travertine (`#EBE4D5`)
   - Primary Ink: Deep Banyan Charcoal (`#1B241E`)
   - Muted Ink: Lichen & Moss (`#5B655D`)
   - Accent: Auroville Laterite Terracotta (`#B56547`) & Aged Brass (`#9E7B4F`)
   - **BANNED:** Pure `#000000`, pure `#FFFFFF`, neon gradients, SaaS glassmorphism cards, and heavy drop shadows (`shadow-xl`). Use subtle `1px` hairline borders (`rgba(27, 36, 30, 0.12)`) and tonal surface shifts.
2. **Typography & Editorial Layout:**
   - Display Headings, suite names & the wordmark: Quiet editorial serif (`Instrument Serif`, 400 regular/italic) with tight tracking (`-0.02em`), fluid `clamp()` sizing, and `0.95–1.05` line-height.
   - Editorial prose & descriptions: Readable serif (`Lora`, 400–500) at `17–18px`, relaxed leading (`1.72–1.8`), and a maximum measure of about `62ch`. Never center-align multi-line paragraphs.
   - Navigation, buttons, form controls, prices, dimensions, distances & labels: Humanist sans (`Hanken Grotesk`, 400–600). Use `tabular-nums` for all numeric data. Keep uppercase micro-label tracking restrained (`0.14em–0.18em`).
   - **Locked font stack:** Instrument Serif (display) + Lora (editorial prose) + Hanken Grotesk (UI, numerals). Loaded via Google Fonts in `index.html` with `display=swap` and mapped to `--font-display` / `--font-body` / `--font-sans` in `src/index.css`. Never substitute these families.
   - Asymmetric 12-column editorial grids with generous negative space (`py-28` to `py-40`). Never center-align multi-line paragraphs.
3. **Scraped Asset Pipeline (`src/assets/nature-nest/`):**
   - All property images live in `src/assets/nature-nest/` (scraped from Nature Nest In's official Agoda/MakeMyTrip/Booking listings) and are imported cleanly via `src/data/propertyImages.ts`.
   - Animate images via `clip-path` wipes and gentle scale settles (`scale(1.08)` -> `scale(1)`) inside `overflow-hidden` containers.

## GSAP & Motion Architecture Rules
1. **React Lifecycle:** ALWAYS wrap GSAP animations inside `useGSAP()` from `@gsap/react` with a container `scope` ref so all ScrollTriggers clean up properly on unmount.
2. **Smooth Scroll Sync:** Connect Lenis to GSAP's ticker (`gsap.ticker.add`) and call `ScrollTrigger.update` on Lenis scroll. Never use `anticipatePin` alongside Lenis.
3. **Easing & Pacing:** Never use default `power1` or `bounce` eases. Use `power3.out`, `expo.out`, or custom cubic-beziers (`cubic-bezier(0.22, 1, 0.36, 1)`) with serene durations (`0.9s`–`1.4s`).
4. **Accessibility:** Wrap scroll animations in `gsap.matchMedia()` respecting `(prefers-reduced-motion: no-preference)`.

## Workflow Verification
- Run `npm run build` at the end of every step to verify zero TypeScript or bundling errors.